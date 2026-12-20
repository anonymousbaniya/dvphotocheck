/**
 * Rotation- & Scale-Normalized Client-Side Eyeglasses Detector
 *
 * Warps the eye/nose-bridge/temple zone into a canonical 320x240 eye-aligned
 * frame (left pupil at (96,128), right pupil at (224,128), IOD = 128px) and
 * evaluates five anatomical cues relative to each subject's own skin tone:
 * 1. Nose bridge horizontal frame/wire ridge
 * 2. Bilateral temple-arm crossings between outer eye corners and cheeks
 * 3. Bilateral lower-rim arc below the eyelids
 * 4. Tinted lens / sunglasses luminance drop or color cast
 * 5. Non-pupil specular lens glare or anti-reflective sheen
 */

export type GlassesDetectionStatus = 'PASS' | 'WARNING' | 'FAIL';

export interface GlassesDetectionResult {
  detected: boolean;
  status: GlassesDetectionStatus;
  confidence: number; // 0.0 to 1.0
  reason: string;
  signals: {
    bridge: number;
    temple: number;
    lowerRim: number;
    sunglasses: number;
    glare: number;
  };
}

interface Point {
  x: number;
  y: number;
  z?: number;
}

const LEFT_PUPIL_IDX = 468;
const RIGHT_PUPIL_IDX = 473;
const LEFT_EYE_OUTER_IDX = 33;
const RIGHT_EYE_OUTER_IDX = 263;
const LEFT_EYE_INNER_IDX = 133;
const RIGHT_EYE_INNER_IDX = 362;
const LEFT_CHEEK_IDX = 234;
const RIGHT_CHEEK_IDX = 454;

const PATCH_W = 320;
const PATCH_H = 240;
const TARGET_LX = 96;
const TARGET_RX = 224;
const TARGET_EY = 128;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lumaAt(data: Uint8ClampedArray, w: number, x: number, y: number): number {
  const xi = clamp(Math.round(x), 0, w - 1);
  const yi = clamp(Math.round(y), 0, PATCH_H - 1);
  const i = (yi * w + xi) * 4;
  return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
}

function rgbAt(data: Uint8ClampedArray, w: number, x: number, y: number): [number, number, number] {
  const xi = clamp(Math.round(x), 0, w - 1);
  const yi = clamp(Math.round(y), 0, PATCH_H - 1);
  const i = (yi * w + xi) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = clamp(Math.floor((sorted.length - 1) * p), 0, sorted.length - 1);
  return sorted[idx];
}

/**
 * Computes mean vertical Sobel magnitude |Gy| and row-wise peak coherence
 * over a rectangular region to spot thin horizontal rims, bridges, and arms.
 */
function measureHorizontalEdgeBand(
  data: Uint8ClampedArray,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  skinLuma: number
): { ridgeScore: number; bandMeanGrad: number; contrastDrop: number } {
  const xs = clamp(Math.floor(x0), 2, PATCH_W - 3);
  const xe = clamp(Math.floor(x1), xs + 4, PATCH_W - 3);
  const ys = clamp(Math.floor(y0), 2, PATCH_H - 3);
  const ye = clamp(Math.floor(y1), ys + 4, PATCH_H - 3);
  const colCount = xe - xs;

  const colMaxGrad: number[] = [];
  const colPeakY: number[] = [];
  let sumGrad = 0;
  let gradCount = 0;
  const rowMinLuma: number[] = [];

  for (let y = ys; y < ye; y++) {
    let rowSum = 0;
    for (let x = xs; x < xe; x++) {
      rowSum += lumaAt(data, PATCH_W, x, y);
    }
    rowMinLuma.push(rowSum / colCount);
  }

  for (let x = xs; x < xe; x++) {
    let bestG = 0;
    let bestY = ys;
    for (let y = ys; y < ye; y++) {
      const top =
        lumaAt(data, PATCH_W, x - 1, y - 1) +
        2 * lumaAt(data, PATCH_W, x, y - 1) +
        lumaAt(data, PATCH_W, x + 1, y - 1);
      const bot =
        lumaAt(data, PATCH_W, x - 1, y + 1) +
        2 * lumaAt(data, PATCH_W, x, y + 1) +
        lumaAt(data, PATCH_W, x + 1, y + 1);
      const gy = Math.abs(bot - top) / 4; // normalized ~0..255
      const left =
        lumaAt(data, PATCH_W, x - 1, y - 1) +
        2 * lumaAt(data, PATCH_W, x - 1, y) +
        lumaAt(data, PATCH_W, x - 1, y + 1);
      const right =
        lumaAt(data, PATCH_W, x + 1, y - 1) +
        2 * lumaAt(data, PATCH_W, x + 1, y) +
        lumaAt(data, PATCH_W, x + 1, y + 1);
      const gx = Math.abs(right - left) / 4;

      // Favor predominantly horizontal edges (frame tops, bottoms, bridge, temple arms)
      const horiz = gy > gx * 1.15 ? gy : gy * 0.35;
      sumGrad += horiz;
      gradCount++;
      if (horiz > bestG) {
        bestG = horiz;
        bestY = y;
      }
    }
    colMaxGrad.push(bestG);
    colPeakY.push(bestY);
  }

  const bandMeanGrad = gradCount > 0 ? sumGrad / gradCount : 0;
  const peakYMedian = median(colPeakY);
  const strongThreshold = Math.max(11, Math.min(24, skinLuma * 0.085));

  let coherentStrong = 0;
  let strongSum = 0;
  for (let i = 0; i < colCount; i++) {
    // Allow gently curved lower rims (tolerance +-10px from median peak Y)
    if (colMaxGrad[i] >= strongThreshold && Math.abs(colPeakY[i] - peakYMedian) <= 10) {
      coherentStrong++;
      strongSum += colMaxGrad[i];
    }
  }

  const coverage = coherentStrong / Math.max(1, colCount);
  const avgPeak = coherentStrong > 0 ? strongSum / coherentStrong : 0;

  // Contrast deviation of the darkest/brightest horizontal row against region median
  const rowMedian = median(rowMinLuma);
  const darkestRow = Math.min(...rowMinLuma);
  const contrastDrop = Math.max(0, rowMedian - darkestRow);

  // Also capture horizontal-edge fraction using a lower wire-frame floor
  const strengthFactor = clamp((avgPeak - 9) / 28, 0, 1);
  const dropFactor = clamp((contrastDrop - 7) / 36, 0, 1);
  const ridgeScore = clamp(coverage * (0.65 * strengthFactor + 0.35 * dropFactor) * 1.35, 0, 1);

  return { ridgeScore, bandMeanGrad, contrastDrop };
}

/**
 * Computes pure pixel features on a pre-aligned 320x240 RGBA eye patch.
 * Exported separately so Node/sharp verification tests can validate calibration
 * identically to browser Canvas execution.
 */
export function evaluateGlassesPatch(
  data: Uint8ClampedArray,
  bounds?: {
    leftOuterX: number;
    rightOuterX: number;
    leftInnerX: number;
    rightInnerX: number;
    leftTempleX: number;
    rightTempleX: number;
  }
): GlassesDetectionResult {
  const b = bounds ?? {
    leftOuterX: 70,
    rightOuterX: 250,
    leftInnerX: 124,
    rightInnerX: 196,
    leftTempleX: 18,
    rightTempleX: 302,
  };

  // Sample skin baseline from lower cheeks and nose bridge/tip area (immune to hair bangs)
  const skinSamples: number[] = [];
  const skinRGB: { r: number; g: number; b: number }[] = [];
  const collectSkin = (x0: number, x1: number, y0: number, y1: number) => {
    for (let y = Math.floor(y0); y < Math.floor(y1); y += 3) {
      for (let x = Math.floor(x0); x < Math.floor(x1); x += 3) {
        const [r, g, bl] = rgbAt(data, PATCH_W, x, y);
        skinSamples.push(0.299 * r + 0.587 * g + 0.114 * bl);
        skinRGB.push({ r, g, b: bl });
      }
    }
  };
  collectSkin(60, 108, 202, 228);
  collectSkin(212, 260, 202, 228);
  collectSkin(144, 176, 170, 198);

  const skinLuma = Math.max(40, median(skinSamples));
  const skinR = median(skinRGB.map((c) => c.r));
  const skinG = median(skinRGB.map((c) => c.g));
  const skinB = median(skinRGB.map((c) => c.b));

  // Skin smoothness baseline on lower cheeks so noisy/low-light photos don't false-flag
  const cheekNoiseLeft = measureHorizontalEdgeBand(data, 64, 114, 202, 228, skinLuma).bandMeanGrad;
  const cheekNoiseRight = measureHorizontalEdgeBand(data, 206, 256, 202, 228, skinLuma).bandMeanGrad;
  const noiseFloor = Math.max(1.8, (cheekNoiseLeft + cheekNoiseRight) / 2);

  // 1. Nose bridge region between inner eye corners
  const bridgeX0 = clamp(b.leftInnerX + 6, 130, 152);
  const bridgeX1 = clamp(b.rightInnerX - 6, 168, 190);
  const bridgeMeas = measureHorizontalEdgeBand(data, bridgeX0, bridgeX1, 102, 148, skinLuma);
  // Compare bridge gradient ratio against bare cheek baseline
  const bridgeNoiseRatio = bridgeMeas.bandMeanGrad / noiseFloor;
  const bridge = clamp(
    bridgeMeas.ridgeScore * 0.72 + clamp((bridgeNoiseRatio - 1.55) / 2.2, 0, 1) * 0.28,
    0,
    1
  );

  // 2. Bilateral temple-arm regions (outside outer eye corner toward temple/hairline)
  const leftTempleSpan = b.leftOuterX - b.leftTempleX;
  const rightTempleSpan = b.rightTempleX - b.rightOuterX;
  const ltX0 = clamp(b.leftTempleX + leftTempleSpan * 0.14, 8, b.leftOuterX - 18);
  const ltX1 = clamp(b.leftOuterX - leftTempleSpan * 0.08, ltX0 + 10, b.leftOuterX - 2);
  const rtX0 = clamp(b.rightOuterX + rightTempleSpan * 0.08, b.rightOuterX + 2, 304);
  const rtX1 = clamp(b.rightTempleX - rightTempleSpan * 0.14, rtX0 + 10, 312);

  const leftTempleMeas = measureHorizontalEdgeBand(data, ltX0, ltX1, 104, 150, skinLuma);
  const rightTempleMeas = measureHorizontalEdgeBand(data, rtX0, rtX1, 104, 150, skinLuma);
  const ltNorm = clamp(
    leftTempleMeas.ridgeScore * 0.75 + clamp((leftTempleMeas.bandMeanGrad / noiseFloor - 1.6) / 2.5, 0, 1) * 0.25,
    0,
    1
  );
  const rtNorm = clamp(
    rightTempleMeas.ridgeScore * 0.75 + clamp((rightTempleMeas.bandMeanGrad / noiseFloor - 1.6) / 2.5, 0, 1) * 0.25,
    0,
    1
  );
  const temple = clamp(Math.min(ltNorm, rtNorm) * 0.65 + ((ltNorm + rtNorm) / 2) * 0.35, 0, 1);

  // 3. Bilateral lower-rim arc well below lower eyelid lash line (y=154..198)
  const lrLeft = measureHorizontalEdgeBand(
    data,
    clamp(b.leftOuterX - 6, 48, 82),
    clamp(b.leftInnerX + 10, 120, 148),
    154,
    198,
    skinLuma
  );
  const lrRight = measureHorizontalEdgeBand(
    data,
    clamp(b.rightInnerX - 10, 172, 200),
    clamp(b.rightOuterX + 6, 238, 272),
    154,
    198,
    skinLuma
  );
  const lrLNorm = clamp(
    lrLeft.ridgeScore * 0.75 + clamp((lrLeft.bandMeanGrad / noiseFloor - 1.6) / 2.2, 0, 1) * 0.25,
    0,
    1
  );
  const lrRNorm = clamp(
    lrRight.ridgeScore * 0.75 + clamp((lrRight.bandMeanGrad / noiseFloor - 1.6) / 2.2, 0, 1) * 0.25,
    0,
    1
  );
  const lowerRim = clamp(Math.min(lrLNorm, lrRNorm) * 0.65 + ((lrLNorm + lrRNorm) / 2) * 0.35, 0, 1);

  // 4. Tinted lens / sunglasses detection inside eye boxes
  const sampleEyeBox = (x0: number, x1: number, y0: number, y1: number) => {
    const lumas: number[] = [];
    let colorDiffSum = 0;
    let count = 0;
    for (let y = y0; y <= y1; y += 2) {
      for (let x = x0; x <= x1; x += 2) {
        const [r, g, bl] = rgbAt(data, PATCH_W, x, y);
        const l = 0.299 * r + 0.587 * g + 0.114 * bl;
        lumas.push(l);
        // Normalize chromaticity shift relative to cheek skin
        const sum = r + g + bl + 1;
        const sSum = skinR + skinG + skinB + 1;
        colorDiffSum += Math.abs(r / sum - skinR / sSum) + Math.abs(g / sum - skinG / sSum) + Math.abs(bl / sum - skinB / sSum);
        count++;
      }
    }
    return {
      p75: percentile(lumas, 0.75),
      med: median(lumas),
      chromaShift: count > 0 ? colorDiffSum / count : 0,
    };
  };
  const leftEyeBox = sampleEyeBox(TARGET_LX - 28, TARGET_LX + 28, TARGET_EY - 14, TARGET_EY + 16);
  const rightEyeBox = sampleEyeBox(TARGET_RX - 28, TARGET_RX + 28, TARGET_EY - 14, TARGET_EY + 16);
  const avgEyeP75Ratio = ((leftEyeBox.p75 + rightEyeBox.p75) / 2) / skinLuma;
  const avgEyeMedRatio = ((leftEyeBox.med + rightEyeBox.med) / 2) / skinLuma;
  const avgChromaShift = (leftEyeBox.chromaShift + rightEyeBox.chromaShift) / 2;

  // Bare eyes always retain bright sclera/upper-lid skin (p75 >= ~0.62 * skinLuma)
  const darkTintScore = clamp((0.58 - avgEyeP75Ratio) / 0.28, 0, 1);
  const strongMidDrop = clamp((0.46 - avgEyeMedRatio) / 0.24, 0, 1);
  const tintShiftScore = avgEyeMedRatio < 0.78 ? clamp((avgChromaShift - 0.11) / 0.14, 0, 1) : 0;
  const sunglasses = clamp(Math.max(darkTintScore * 0.75 + strongMidDrop * 0.25, tintShiftScore * 0.85), 0, 1);

  // 5. Specular glare / anti-reflective lens sheen (outside natural pupil catchlights)
  let glarePixels = 0;
  let sheenPixels = 0;
  let lensPixels = 0;
  const scanGlare = (cx: number, cy: number) => {
    for (let y = cy - 28; y <= cy + 32; y += 2) {
      for (let x = cx - 32; x <= cx + 32; x += 2) {
        const distPupil = Math.hypot(x - cx, y - cy);
        if (distPupil < 13) continue; // ignore natural iris catchlight
        const [r, g, bl] = rgbAt(data, PATCH_W, x, y);
        const l = 0.299 * r + 0.587 * g + 0.114 * bl;
        lensPixels++;
        if (l > Math.min(240, skinLuma + 42) && l > 218) {
          glarePixels++;
        }
        // Green/purple AR reflection sheen over skin tones
        if (g > r + 14 && g > bl + 4 && l > 90 && l < 245) {
          sheenPixels++;
        }
      }
    }
  };
  scanGlare(TARGET_LX, TARGET_EY);
  scanGlare(TARGET_RX, TARGET_EY);
  const glareFrac = glarePixels / Math.max(1, lensPixels);
  const sheenFrac = sheenPixels / Math.max(1, lensPixels);
  const glare = clamp(Math.max((glareFrac - 0.025) / 0.08, (sheenFrac - 0.02) / 0.06), 0, 1);

  // Combine orthogonal cues — frames fire bridge + lowerRim + temple simultaneously
  const weighted = clamp(
    bridge * 0.34 +
      temple * 0.28 +
      lowerRim * 0.28 +
      glare * 0.10,
    0,
    1
  );

  // Strong multi-cue corroboration boosts certainty without triggering on a single noisy cue
  const cueHits = [bridge >= 0.36, temple >= 0.36, lowerRim >= 0.36, glare >= 0.45].filter(Boolean).length;
  let confidence = Math.max(weighted, sunglasses);
  if (cueHits >= 3) {
    confidence = Math.max(confidence, 0.85);
  } else if (cueHits === 2 && bridge >= 0.40) {
    confidence = Math.max(confidence, 0.68);
  }

  confidence = Math.round(confidence * 100) / 100;

  let status: GlassesDetectionStatus = 'PASS';
  let detected = false;
  let reason =
    'No eyeglasses frames, tinted lenses, or strong lens glare detected. Visually confirm ultra-thin rimless glasses are removed.';

  if (sunglasses >= 0.60) {
    status = 'FAIL';
    detected = true;
    reason =
      'Tinted lenses or sunglasses detected over the eyes. Remove all eyewear (including shaded prescription lenses) before submitting.';
  } else if (confidence >= 0.56 || (cueHits >= 2 && (bridge >= 0.42 || lowerRim >= 0.46))) {
    status = 'FAIL';
    detected = true;
    const cues: string[] = [];
    if (bridge >= 0.36) cues.push('nose-bridge frame');
    if (lowerRim >= 0.36) cues.push('lower lens rims');
    if (temple >= 0.36) cues.push('temple arms');
    if (glare >= 0.45) cues.push('lens glare');
    const detailText = cues.length > 0 ? ` (${cues.join(', ')})` : '';
    reason = `Eyeglasses detected${detailText}. Remove all glasses, including clear prescription frames, per U.S. State Department policy.`;
  } else if (confidence >= 0.34 || temple >= 0.48 || (bridge >= 0.42 && lowerRim >= 0.25) || (bridge >= 0.26 && glare >= 0.35)) {
    status = 'WARNING';
    detected = true;
    reason =
      'Possible thin eyeglasses, rimless arms, or lens reflections detected around the eye area. If wearing glasses, remove them and retake the photo.';
  }

  return {
    detected,
    status,
    confidence,
    reason,
    signals: {
      bridge: Math.round(bridge * 100) / 100,
      temple: Math.round(temple * 100) / 100,
      lowerRim: Math.round(lowerRim * 100) / 100,
      sunglasses: Math.round(sunglasses * 100) / 100,
      glare: Math.round(glare * 100) / 100,
    },
  };
}

/**
 * Browser entry point: warps the source HTMLImageElement around detected MediaPipe
 * eye landmarks into a canonical 320x240 canvas and runs evaluateGlassesPatch().
 */
export function detectEyeglasses(
  image: HTMLImageElement,
  landmarks: Point[]
): GlassesDetectionResult {
  const w = image.naturalWidth || image.width;
  const h = image.naturalHeight || image.height;

  const leftEye = landmarks[LEFT_PUPIL_IDX] || landmarks[LEFT_EYE_OUTER_IDX];
  const rightEye = landmarks[RIGHT_PUPIL_IDX] || landmarks[RIGHT_EYE_OUTER_IDX];

  const lx = leftEye.x * w;
  const ly = leftEye.y * h;
  const rx = rightEye.x * w;
  const ry = rightEye.y * h;

  const dx = rx - lx;
  const dy = ry - ly;
  const iod = Math.hypot(dx, dy);

  if (!iod || iod < 12) {
    return {
      detected: false,
      status: 'WARNING',
      confidence: 0,
      reason: 'Eye spacing was too small to check reliably for eyeglasses. Use a closer, well-lit portrait.',
      signals: { bridge: 0, temple: 0, lowerRim: 0, sunglasses: 0, glare: 0 },
    };
  }

  const angle = Math.atan2(dy, dx);
  const scale = (TARGET_RX - TARGET_LX) / iod;
  const midSrcX = (lx + rx) / 2;
  const midSrcY = (ly + ry) / 2;
  const midDstX = (TARGET_LX + TARGET_RX) / 2;
  const midDstY = TARGET_EY;

  const canvas = document.createElement('canvas');
  canvas.width = PATCH_W;
  canvas.height = PATCH_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      detected: false,
      status: 'WARNING',
      confidence: 0,
      reason: 'Canvas context unavailable for eyeglasses check.',
      signals: { bridge: 0, temple: 0, lowerRim: 0, sunglasses: 0, glare: 0 },
    };
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PATCH_W, PATCH_H);
  ctx.save();
  ctx.translate(midDstX, midDstY);
  ctx.scale(scale, scale);
  ctx.rotate(-angle);
  ctx.translate(-midSrcX, -midSrcY);
  ctx.drawImage(image, 0, 0, w, h);
  ctx.restore();

  const cosA = Math.cos(-angle);
  const sinA = Math.sin(-angle);
  const toPatchX = (idx: number): number => {
    const p = landmarks[idx];
    const px = p.x * w - midSrcX;
    const py = p.y * h - midSrcY;
    return midDstX + (px * cosA - py * sinA) * scale;
  };

  const imgData = ctx.getImageData(0, 0, PATCH_W, PATCH_H).data;
  return evaluateGlassesPatch(imgData, {
    leftOuterX: toPatchX(LEFT_EYE_OUTER_IDX),
    rightOuterX: toPatchX(RIGHT_EYE_OUTER_IDX),
    leftInnerX: toPatchX(LEFT_EYE_INNER_IDX),
    rightInnerX: toPatchX(RIGHT_EYE_INNER_IDX),
    leftTempleX: toPatchX(LEFT_CHEEK_IDX),
    rightTempleX: toPatchX(RIGHT_CHEEK_IDX),
  });
}
