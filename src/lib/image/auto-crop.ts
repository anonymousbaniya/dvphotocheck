/**
 * Mathematical AI Auto-Crop Engine for U.S. Diversity Visa Photos
 *
 * Computes affine transform parameters around canvas center (targetCanvasSize / 2)
 * to achieve:
 * - 0.0 deg horizontal eye level
 * - 59.0% head height ratio (crown to chin)
 * - 62.5% eye level measured from bottom (37.5% from top)
 * - Horizontal centering on nose bridge axis
 */

import { getFaceLandmarker } from '../vision/mediapipe-singleton';

export interface AutoCropTransform {
  rotationDegrees: number;
  sourceCropBox: {
    x: number;
    y: number;
    size: number;
  };
  scale: number;
  panX: number;
  panY: number;
  metrics: {
    headHeightPx: number;
    headHeightRatio: number;
    eyeHeightRatio: number;
    rollDegrees: number;
    dEyeChin: number;
    crownY: number;
    chinY: number;
    eyeY: number;
    noseX: number;
  };
}

const CHIN_IDX = 152;
const NOSE_IDX = 1;
const LEFT_PUPIL_IDX = 468;
const RIGHT_PUPIL_IDX = 473;
const LEFT_OUTER_EYE_IDX = 33;
const RIGHT_OUTER_EYE_IDX = 263;

/**
 * Executes MediaPipe facial landmarking and calculates the optimal crop transform
 * compatible with center-pivoted canvas rotation.
 */
export async function calculateAutoCrop(
  image: HTMLImageElement,
  targetCanvasSize = 600
): Promise<AutoCropTransform | null> {
  const landmarker = await getFaceLandmarker();
  const w = image.naturalWidth || image.width;
  const h = image.naturalHeight || image.height;

  const result = landmarker.detect(image);
  if (!result || !result.faceLandmarks || result.faceLandmarks.length === 0) {
    return null;
  }

  const landmarks = result.faceLandmarks[0];

  const leftEye = landmarks[LEFT_PUPIL_IDX] || landmarks[LEFT_OUTER_EYE_IDX];
  const rightEye = landmarks[RIGHT_PUPIL_IDX] || landmarks[RIGHT_OUTER_EYE_IDX];
  const chin = landmarks[CHIN_IDX];
  const nose = landmarks[NOSE_IDX];

  const leftEyeY = leftEye.y * h;
  const leftEyeX = leftEye.x * w;
  const rightEyeY = rightEye.y * h;
  const rightEyeX = rightEye.x * w;

  const eyeY = (leftEyeY + rightEyeY) / 2;
  const chinY = chin.y * h;
  const noseX = nose.x * w;

  const dy = rightEyeY - leftEyeY;
  const dx = rightEyeX - leftEyeX;
  const rollRadians = Math.atan2(dy, dx);
  const rollDegrees = rollRadians * (180 / Math.PI);
  const rotationDegrees = -rollDegrees;

  const dEyeChin = Math.abs(chinY - eyeY);
  const crownY = Math.max(0, eyeY - 0.85 * dEyeChin);
  const headHeightPx = Math.abs(chinY - crownY);

  const S = Math.max(headHeightPx / 0.59, 100);
  const cropX = noseX - S / 2;
  const cropY = eyeY - 0.375 * S;
  const scale = targetCanvasSize / S;

  // Solve panX/panY so rotating by rotationDegrees around (cx, cy) places (noseX, eyeY) at (tx, ty).
  const cx = targetCanvasSize / 2;
  const cy = targetCanvasSize / 2;
  const tx = targetCanvasSize / 2;
  const ty = 0.375 * targetCanvasSize;
  const theta = (rotationDegrees * Math.PI) / 180;
  const offsetX = tx - cx;
  const offsetY = ty - cy;

  const preRotateX = cx + offsetX * Math.cos(-theta) - offsetY * Math.sin(-theta);
  const preRotateY = cy + offsetX * Math.sin(-theta) + offsetY * Math.cos(-theta);

  const panX = preRotateX - noseX * scale;
  const panY = preRotateY - eyeY * scale;

  return {
    rotationDegrees: Math.round(rotationDegrees * 100) / 100,
    sourceCropBox: {
      x: Math.round(cropX),
      y: Math.round(cropY),
      size: Math.round(S),
    },
    scale,
    panX,
    panY,
    metrics: {
      headHeightPx: Math.round(headHeightPx),
      headHeightRatio: 0.59,
      eyeHeightRatio: 0.625,
      rollDegrees: Math.round(rollDegrees * 10) / 10,
      dEyeChin: Math.round(dEyeChin),
      crownY: Math.round(crownY),
      chinY: Math.round(chinY),
      eyeY: Math.round(eyeY),
      noseX: Math.round(noseX),
    },
  };
}
