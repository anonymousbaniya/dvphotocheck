"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Camera,
  Crosshair,
  RotateCw,
  RotateCcw,
  Download,
  Printer,
  Users,
  CheckCircle2,
  Sliders,
  Trash2,
  Plus,
  X,
} from "lucide-react";
import confetti from "canvas-confetti";
import { convertToStandardImage, type NormalizedImageResult } from "@/lib/image/heic-converter";
import { calculateAutoCrop } from "@/lib/image/auto-crop";
import { applyBackgroundLightener } from "@/lib/image/bg-lightener";
import {
  compressToDVSpec,
  generate4x6PrintSheet,
  exportFamilyBatchZip,
  type CompressedPhotoResult,
  type FamilyMemberItem,
} from "@/lib/image/exporter";
import { CameraCapture } from "@/components/tools/CameraCapture";
import { cn } from "@/lib/utils";

const CANONICAL_SIZE = 600;

export default function CropStudioPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imageResult, setImageResult] = useState<NormalizedImageResult | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAutoAligning, setIsAutoAligning] = useState(false);
  const [alignSuccess, setAlignSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [targetSize, setTargetSize] = useState<600 | 1200>(600);

  // Transform coordinates kept in canonical 600x600 reference space
  const [zoom, setZoom] = useState(1.0);
  const [baseRotation, setBaseRotation] = useState(0);
  const [tiltRotation, setTiltRotation] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [initialFit, setInitialFit] = useState({ zoom: 1.0, panX: 0, panY: 0 });

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [showGuides, setShowGuides] = useState(true);
  const [showOval, setShowOval] = useState(true);
  const [enableBgLightener, setEnableBgLightener] = useState(false);
  const [lumaThreshold, setLumaThreshold] = useState(215);

  const [compressedResult, setCompressedResult] = useState<CompressedPhotoResult | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isSavingMember, setIsSavingMember] = useState(false);

  const [isFamilyDrawerOpen, setIsFamilyDrawerOpen] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<FamilyMemberItem[]>([]);
  const [selectedRole, setSelectedRole] = useState<"Principal" | "Spouse" | "Child">("Principal");
  const [memberName, setMemberName] = useState("");

  const totalRotation = baseRotation + tiltRotation;

  const handleProcessFile = useCallback(async (file: File | Blob) => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const normalized = await convertToStandardImage(file);
      const w = normalized.width;
      const h = normalized.height;
      const fitScale = Math.min(CANONICAL_SIZE / w, CANONICAL_SIZE / h);
      const fitPanX = (CANONICAL_SIZE - w * fitScale) / 2;
      const fitPanY = (CANONICAL_SIZE - h * fitScale) / 2;

      setImageResult(normalized);
      setAlignSuccess(false);
      setZoom(fitScale);
      setBaseRotation(0);
      setTiltRotation(0);
      setPanX(fitPanX);
      setPanY(fitPanY);
      setInitialFit({ zoom: fitScale, panX: fitPanX, panY: fitPanY });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load image.";
      setErrorMessage(msg);
    }
  }, []);

  // Load transferred image from /checker if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const transferredData = sessionStorage.getItem("dv_photo_transfer");
      if (transferredData) {
        sessionStorage.removeItem("dv_photo_transfer");
        fetch(transferredData)
          .then((res) => res.blob())
          .then((blob) => handleProcessFile(blob))
          .catch((e) => console.warn("Failed to load transferred photo:", e));
      }
    }
  }, [handleProcessFile]);

  // Close Family Packager modal with Escape
  useEffect(() => {
    if (!isFamilyDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFamilyDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFamilyDrawerOpen]);

  const handleAutoAlign = async () => {
    if (!imageResult?.image) return;
    setIsAutoAligning(true);
    setAlignSuccess(false);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const result = await calculateAutoCrop(imageResult.image, CANONICAL_SIZE);
      if (result) {
        setBaseRotation(0);
        setTiltRotation(result.rotationDegrees);
        setZoom(result.scale);
        setPanX(result.panX);
        setPanY(result.panY);
        setAlignSuccess(true);

        confetti({
          particleCount: 30,
          spread: 50,
          origin: { y: 0.65 },
          colors: ["#1D4ED8", "#059669"],
        });
      } else {
        setErrorMessage("Could not detect facial landmarks clearly. Ensure face is well-lit and directly facing the camera.");
      }
    } catch (err) {
      console.error("[Auto-Crop Error]", err);
      setErrorMessage("Face alignment model failed to load. Adjust the framing with the manual controls.");
    } finally {
      setIsAutoAligning(false);
    }
  };

  // Render canvas at targetSize (600 or 1200) using canonical 600x600 math
  const renderCanvas = useCallback(() => {
    if (!canvasRef.current || !imageResult?.image) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imageResult.image;
    const size = targetSize;
    const ratio = size / CANONICAL_SIZE;
    canvas.width = size;
    canvas.height = size;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.scale(ratio, ratio);
    ctx.translate(CANONICAL_SIZE / 2, CANONICAL_SIZE / 2);
    ctx.rotate((totalRotation * Math.PI) / 180);
    ctx.translate(-CANONICAL_SIZE / 2, -CANONICAL_SIZE / 2);
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);
    ctx.drawImage(img, 0, 0);
    ctx.restore();

    if (enableBgLightener) {
      applyBackgroundLightener(ctx, size, size, {
        lumaThreshold,
        maxSaturation: 0.16,
        featherStrength: 0.9,
      });
    }
  }, [imageResult, targetSize, zoom, totalRotation, panX, panY, enableBgLightener, lumaThreshold]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // Debounced live file-size estimate so dragging stays smooth
  useEffect(() => {
    if (!canvasRef.current || !imageResult?.image) return;
    const canvas = canvasRef.current;
    const timer = setTimeout(() => {
      compressToDVSpec(canvas, targetSize)
        .then((res) => setCompressedResult(res))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [imageResult, targetSize, zoom, totalRotation, panX, panY, enableBgLightener, lumaThreshold]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANONICAL_SIZE / (rect.width || CANONICAL_SIZE);
    const scaleY = CANONICAL_SIZE / (rect.height || CANONICAL_SIZE);
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX * scaleX - panX,
      y: e.clientY * scaleY - panY,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANONICAL_SIZE / (rect.width || CANONICAL_SIZE);
    const scaleY = CANONICAL_SIZE / (rect.height || CANONICAL_SIZE);
    setPanX(e.clientX * scaleX - dragStartRef.current.x);
    setPanY(e.clientY * scaleY - dragStartRef.current.y);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleDownloadSingle = async () => {
    if (!canvasRef.current) return;
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const res = await compressToDVSpec(canvasRef.current, targetSize);
      const url = URL.createObjectURL(res.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `DV_Lottery_Photo_${targetSize}x${targetSize}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatusMessage(`Exported ${targetSize}×${targetSize} JPEG (${res.sizeKb} KB).`);
    } catch {
      setErrorMessage("Failed to export photo. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPrintSheet = async () => {
    if (!canvasRef.current) return;
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const sheetBlob = await generate4x6PrintSheet(canvasRef.current);
      const url = URL.createObjectURL(sheetBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "DV_Lottery_4x6_Print_Sheet_300DPI.jpg";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatusMessage("Exported 4×6 print sheet (6 photos at 300 DPI).");
    } catch {
      setErrorMessage("Failed to generate 4×6 print sheet.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleAddToFamilyQueue = async (openModal = true) => {
    if (!canvasRef.current) return;
    setIsSavingMember(true);
    setErrorMessage(null);
    try {
      const res = await compressToDVSpec(canvasRef.current, 600);
      const previewUrl = URL.createObjectURL(res.blob);
      setFamilyMembers((prev) => {
        const nextIndex = prev.length + 1;
        const newMember: FamilyMemberItem = {
          id: Math.random().toString(36).substring(2, 9),
          role: selectedRole,
          fullName: memberName.trim() || `${selectedRole}_${nextIndex}`,
          blob: res.blob,
          previewUrl,
        };
        return [...prev, newMember];
      });
      setMemberName("");
      if (openModal) {
        setIsFamilyDrawerOpen(true);
      }
    } catch {
      setErrorMessage("Failed to queue family photo.");
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleRemoveMember = (id: string) => {
    setFamilyMembers((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleClearFamilyQueue = () => {
    familyMembers.forEach((m) => {
      if (m.previewUrl) URL.revokeObjectURL(m.previewUrl);
    });
    setFamilyMembers([]);
  };

  const handleDownloadFamilyZip = async () => {
    if (familyMembers.length === 0) return;
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const zipBlob = await exportFamilyBatchZip(familyMembers);
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "DV_Lottery_Family_Photos.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setErrorMessage("Failed to create family ZIP archive.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleSendToChecker = async () => {
    if (!canvasRef.current) return;
    try {
      const res = await compressToDVSpec(canvasRef.current, targetSize);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          try {
            sessionStorage.setItem("dv_photo_transfer", reader.result);
          } catch {
            // ignore quota failure
          }
        }
        router.push("/checker");
      };
      reader.readAsDataURL(res.blob);
    } catch {
      router.push("/checker");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#ddd8ce]">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#0f172a] tracking-tight">
            Crop &amp; Alignment Studio
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl">
            Detect facial landmarks, level head tilt to 0°, export 600×600 or 1200×1200 px JPEGs under 240 KB, or package family photos into a single ZIP archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsFamilyDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md bg-white text-[#0f172a] border border-[#7c8594] hover:bg-[#f4f2ec] transition-colors"
          >
            <Users className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
            <span>Family Packager ({familyMembers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Take Photo</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div role="alert" className="p-3.5 rounded-md bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md hover:bg-[#ffe4e6]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {statusMessage && (
        <div role="status" className="p-3.5 rounded-md bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss status"
            className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md hover:bg-[#d1fae5]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Optical Canvas Workbench (Cols 1-7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="border border-[#ddd8ce] rounded-lg bg-white overflow-hidden">
            {/* Resolution & Status Bar */}
            <div className="px-4 sm:px-5 py-3 bg-[#f4f2ec] border-b border-[#ddd8ce] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 font-mono text-xs">
                <span className="font-bold text-[#0f172a]">
                  {targetSize} × {targetSize} PX
                </span>
                {alignSuccess && (
                  <span className="text-[11px] font-semibold bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0] px-2 py-0.5 rounded-sm">
                    Biometrics Aligned
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 bg-white border border-[#ddd8ce] p-1 rounded-md" role="group" aria-label="Export resolution">
                <button
                  type="button"
                  aria-pressed={targetSize === 600}
                  onClick={() => setTargetSize(600)}
                  className={cn(
                    "px-3 min-h-[44px] text-xs font-semibold rounded-sm transition-colors",
                    targetSize === 600
                      ? "bg-[#1d4ed8] text-white"
                      : "bg-white text-[#0f172a] hover:bg-[#f4f2ec]"
                  )}
                >
                  600 × 600
                </button>
                <button
                  type="button"
                  aria-pressed={targetSize === 1200}
                  onClick={() => setTargetSize(1200)}
                  className={cn(
                    "px-3 min-h-[44px] text-xs font-semibold rounded-sm transition-colors",
                    targetSize === 1200
                      ? "bg-[#1d4ed8] text-white"
                      : "bg-white text-[#0f172a] hover:bg-[#f4f2ec]"
                  )}
                >
                  1200 × 1200 (HD)
                </button>
              </div>
            </div>

            {/* Darkroom Optical Viewport */}
            <div className="p-4 sm:p-5 bg-[#0f172a]">
              <div className="relative aspect-square w-full max-w-[520px] mx-auto rounded-sm overflow-hidden bg-black border border-[#334155] flex items-center justify-center select-none">
                {imageResult ? (
                  <>
                    <canvas
                      ref={canvasRef}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      aria-label="Crop Studio interactive photo canvas"
                      className="w-full h-full object-contain cursor-grab active:cursor-grabbing canvas-interactive"
                    />

                    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 600" aria-hidden="true">
                      {showGuides && (
                        <>
                          <rect x="0" y="30" width="600" height="90" fill="#10B981" fillOpacity="0.08" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" />
                          <text x="12" y="50" fill="#059669" fontSize="15" fontWeight="bold" fontFamily="monospace">CROWN ZONE (50% - 69%)</text>

                          <rect x="0" y="186" width="600" height="78" fill="#06B6D4" fillOpacity="0.12" stroke="#06B6D4" strokeWidth="1.5" />
                          <text x="12" y="206" fill="#0284C7" fontSize="15" fontWeight="bold" fontFamily="monospace">EYE LEVEL BAND (56% - 69%)</text>
                          <line x1="0" y1="225" x2="600" y2="225" stroke="#0284C7" strokeWidth="2" strokeDasharray="3 3" />
                          <text x="440" y="220" fill="#0284C7" fontSize="13" fontFamily="monospace">Target Y=225</text>

                          <line x1="0" y1="387" x2="600" y2="387" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" />
                          <text x="12" y="410" fill="#059669" fontSize="15" fontWeight="bold" fontFamily="monospace">CHIN LINE (59.5% HEIGHT)</text>

                          <line x1="300" y1="0" x2="300" y2="600" stroke="#64748B" strokeWidth="1" strokeDasharray="6 6" opacity="0.7" />
                        </>
                      )}

                      {showOval && (
                        <ellipse cx="300" cy="225" rx="130" ry="175" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.85" />
                      )}
                    </svg>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-white hover:bg-[#1e293b]/60 transition-colors space-y-3"
                  >
                    <div className="w-14 h-14 rounded-md border border-[#334155] bg-[#1e293b] text-[#93c5fd] flex items-center justify-center">
                      <Upload className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-white">Choose or drop a photo to crop</p>
                      <p className="text-xs text-[#cbd5e1] mt-1">Accepts JPEG, PNG, Apple HEIC, and WebP</p>
                    </div>
                  </button>
                )}
              </div>

              <div className="mt-3 max-w-[520px] mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#cbd5e1]">
                <span>Drag canvas to pan</span>
                <span>Head: 50%–69% | Eyes: 56%–69%</span>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleProcessFile(e.target.files[0]);
                }
              }}
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              className="sr-only"
            />
          </div>

          {/* Overlay Toggles & New Photo Trigger */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <button
              type="button"
              aria-pressed={showGuides}
              onClick={() => setShowGuides(!showGuides)}
              className={cn(
                "px-3.5 min-h-[44px] rounded-md border font-semibold transition-colors",
                showGuides
                  ? "bg-[#eff6ff] border-[#93c5fd] text-[#1d4ed8]"
                  : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
              )}
            >
              Measurement Lines
            </button>

            <button
              type="button"
              aria-pressed={showOval}
              onClick={() => setShowOval(!showOval)}
              className={cn(
                "px-3.5 min-h-[44px] rounded-md border font-semibold transition-colors",
                showOval
                  ? "bg-[#eff6ff] border-[#93c5fd] text-[#1d4ed8]"
                  : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
              )}
            >
              Head Oval
            </button>

            {imageResult && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 min-h-[44px] rounded-md border border-[#7c8594] bg-white text-[#0f172a] hover:bg-[#f4f2ec] font-semibold transition-colors ml-auto"
              >
                Replace Photo
              </button>
            )}
          </div>
        </div>

        {/* Right: Calibration & Export Controls (Cols 8-12) */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1-Click Auto-Align Box */}
          <div className="p-5 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0f172a]">
                Automatic Biometric Alignment
              </h2>
              <p className="text-xs text-[#475569]">
                Centers nose axis, targets 59.5% head height, places pupils at 62.5% from bottom, and levels head tilt.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAutoAlign}
              disabled={!imageResult || isAutoAligning}
              className="w-full px-4 min-h-[44px] rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              <span>{isAutoAligning ? "Detecting landmarks..." : "Auto-Align & Crop to Spec"}</span>
            </button>
          </div>

          {/* Manual Fine-Tuning */}
          <div className="p-5 rounded-lg bg-white border border-[#ddd8ce] space-y-5">
            <h2 className="text-sm font-bold text-[#0f172a] flex items-center gap-2 pb-3 border-b border-[#ddd8ce]">
              <Sliders className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
              <span>Manual Fine-Tuning</span>
            </h2>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0f172a]">
                <label htmlFor="crop-zoom-slider">Zoom Scale</label>
                <span className="font-mono text-[#1d4ed8]">{zoom.toFixed(2)}x</span>
              </div>
              <input
                id="crop-zoom-slider"
                type="range"
                min="0.1"
                max="3.0"
                step="0.01"
                value={Math.min(3.0, Math.max(0.1, zoom))}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                disabled={!imageResult}
                className="w-full accent-[#1d4ed8] h-2"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#0f172a]">
                <label htmlFor="crop-tilt-slider">Fine Level Rotation</label>
                <span className="font-mono text-[#1d4ed8]">{totalRotation.toFixed(1)}°</span>
              </div>
              <input
                id="crop-tilt-slider"
                type="range"
                min="-30"
                max="30"
                step="0.1"
                value={Math.min(30, Math.max(-30, tiltRotation))}
                onChange={(e) => setTiltRotation(parseFloat(e.target.value))}
                disabled={!imageResult}
                className="w-full accent-[#1d4ed8] h-2"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBaseRotation((r) => (r - 90) % 360)}
                disabled={!imageResult}
                className="min-h-[44px] px-3 rounded-md border border-[#7c8594] bg-white text-[#0f172a] text-xs font-semibold hover:bg-[#f4f2ec] transition-colors inline-flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>90° Left</span>
              </button>

              <button
                type="button"
                onClick={() => setBaseRotation((r) => (r + 90) % 360)}
                disabled={!imageResult}
                className="min-h-[44px] px-3 rounded-md border border-[#7c8594] bg-white text-[#0f172a] text-xs font-semibold hover:bg-[#f4f2ec] transition-colors inline-flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>90° Right</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setZoom(initialFit.zoom);
                  setBaseRotation(0);
                  setTiltRotation(0);
                  setPanX(initialFit.panX);
                  setPanY(initialFit.panY);
                  setAlignSuccess(false);
                }}
                disabled={!imageResult}
                className="min-h-[44px] px-3 rounded-md border border-[#7c8594] bg-white text-[#0f172a] text-xs font-semibold hover:bg-[#f4f2ec] transition-colors disabled:opacity-50"
              >
                Reset
              </button>
            </div>

            {/* Background Exposure Lightener */}
            <div className="pt-4 border-t border-[#ddd8ce] space-y-3">
              <label htmlFor="crop-clean-bg" className="flex items-center gap-2.5 min-h-[36px]">
                <input
                  id="crop-clean-bg"
                  type="checkbox"
                  checked={enableBgLightener}
                  onChange={(e) => setEnableBgLightener(e.target.checked)}
                  className="w-4 h-4 accent-[#1d4ed8] rounded-sm"
                />
                <span className="text-xs font-bold text-[#0f172a]">
                  White Background Exposure Lightener
                </span>
              </label>

              {enableBgLightener && (
                <div className="space-y-1.5 pl-6">
                  <div className="flex items-center justify-between text-xs font-mono text-[#334155]">
                    <label htmlFor="crop-luma-threshold">Luminance Threshold</label>
                    <span>{lumaThreshold} / 255</span>
                  </div>
                  <input
                    id="crop-luma-threshold"
                    type="range"
                    min="195"
                    max="245"
                    step="1"
                    value={lumaThreshold}
                    onChange={(e) => setLumaThreshold(parseInt(e.target.value, 10))}
                    className="w-full accent-[#1d4ed8] h-2"
                  />
                  <p className="text-xs text-[#475569] leading-snug">
                    Lightens neutral off-white wall shadows while preserving hair and collar edges.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Export Suite */}
          <div className="p-5 rounded-lg bg-white border border-[#ddd8ce] space-y-3.5">
            <div className="p-3.5 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] flex items-center justify-between text-xs font-mono">
              <div>
                <span className="text-[#475569] block text-[10px]">OUTPUT TARGET</span>
                <span className="font-bold text-[#0f172a]">
                  {targetSize} × {targetSize} px (1:1)
                </span>
              </div>
              <div className="text-right">
                <span className="text-[#475569] block text-[10px]">ESTIMATED SIZE</span>
                <span className="font-bold text-[#065f46]">
                  {compressedResult ? `${compressedResult.sizeKb} KB (< 240 KB)` : "Awaiting photo"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSingle}
              disabled={!imageResult || isExporting}
              className="w-full px-4 min-h-[44px] rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download DV Photo ({targetSize}×{targetSize} JPEG)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPrintSheet}
              disabled={!imageResult || isExporting}
              className="w-full px-4 min-h-[44px] rounded-md bg-white text-[#0f172a] border border-[#7c8594] hover:bg-[#f4f2ec] font-semibold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Printer className="w-4 h-4 text-[#475569]" aria-hidden="true" />
              <span>Download 4×6&quot; Print Sheet (6 Photos @ 300 DPI)</span>
            </button>

            <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleAddToFamilyQueue(true)}
                disabled={!imageResult || isSavingMember}
                className="px-3 min-h-[44px] rounded-md bg-[#f4f2ec] text-[#0f172a] border border-[#7c8594] hover:bg-[#eae6dd] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5 text-[#1d4ed8]" aria-hidden="true" />
                <span>{isSavingMember ? "Saving..." : "Queue in Family Pack"}</span>
              </button>

              <button
                type="button"
                onClick={handleSendToChecker}
                disabled={!imageResult}
                className="px-3 min-h-[44px] rounded-md bg-white text-[#0f172a] border border-[#7c8594] hover:bg-[#f4f2ec] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                <span>Verify in 12-Point Audit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Guided Camera Modal */}
      <CameraCapture
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(blob) => handleProcessFile(blob)}
      />

      {/* Family Packager Modal */}
      {isFamilyDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="family-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/75"
          onClick={() => setIsFamilyDrawerOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-lg bg-white border border-[#ddd8ce] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#ddd8ce]">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
                <h2 id="family-modal-title" className="text-base font-bold text-[#0f172a]">
                  Family Batch Photo Packager
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFamilyDrawerOpen(false)}
                aria-label="Close family packager"
                className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md text-[#475569] hover:text-[#0f172a] hover:bg-[#f4f2ec]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] space-y-3">
              <p className="text-xs font-bold text-[#0f172a]">
                Add Current Calibrated Photo As:
              </p>

              <div className="grid grid-cols-3 gap-2 text-xs">
                {(["Principal", "Spouse", "Child"] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={selectedRole === role}
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "min-h-[40px] px-3 rounded-md border text-xs font-semibold transition-colors",
                      selectedRole === role
                        ? "bg-[#1d4ed8] border-[#1d4ed8] text-white"
                        : "bg-white border-[#7c8594] text-[#0f172a] hover:bg-[#fcfbf9]"
                    )}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <label htmlFor="family-member-name" className="block text-xs font-semibold text-[#334155]">
                  Applicant Name (used in exported filename)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    id="family-member-name"
                    type="text"
                    placeholder="Applicant full name"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    className="flex-1 px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-white text-[#0f172a]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddToFamilyQueue(false)}
                    disabled={!imageResult || isSavingMember}
                    className="px-4 min-h-[44px] rounded-md text-xs font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors disabled:opacity-50 shrink-0"
                  >
                    {isSavingMember ? "Saving..." : "Save Photo"}
                  </button>
                </div>
                {!imageResult && (
                  <p className="text-[11px] text-[#475569]">
                    Load and frame a photo in the Crop Studio first before saving to the queue.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#475569]">
                Queued Members ({familyMembers.length})
              </h3>

              {familyMembers.length === 0 ? (
                <p className="text-xs text-[#475569] py-6 text-center border border-dashed border-[#ddd8ce] rounded-md bg-[#fcfbf9]">
                  No family photos queued yet. Load a photo and click Save Photo.
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {familyMembers.map((m, idx) => (
                    <div
                      key={m.id}
                      className="p-2.5 rounded-md bg-[#fcfbf9] border border-[#ddd8ce] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.previewUrl}
                          alt={`${m.fullName} thumbnail`}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-sm object-cover border border-[#ddd8ce] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#0f172a] truncate">
                            {idx + 1}. {m.fullName}
                          </p>
                          <p className="text-[11px] text-[#475569] font-mono">
                            {m.role} · 600×600 JPEG
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m.id)}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#475569] hover:text-[#9f1239] rounded-md transition-colors"
                        aria-label={`Remove ${m.fullName}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#ddd8ce] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleClearFamilyQueue}
                disabled={familyMembers.length === 0}
                className="px-3 min-h-[44px] text-xs font-semibold text-[#475569] hover:text-[#9f1239] disabled:opacity-40"
              >
                Clear Queue
              </button>

              <button
                type="button"
                onClick={handleDownloadFamilyZip}
                disabled={familyMembers.length === 0 || isExporting || isSavingMember}
                className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{isExporting ? "Packaging..." : "Download Family ZIP (.zip)"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
