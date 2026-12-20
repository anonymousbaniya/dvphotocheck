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
  AlertTriangle,
  Sliders,
  Trash2,
  Plus,
  X,
} from "lucide-react";
import { convertToStandardImage, type NormalizedImageResult } from "@/lib/image/heic-converter";
import { calculateAutoCrop } from "@/lib/image/auto-crop";
import { applyBackgroundLightener } from "@/lib/image/bg-lightener";
import { auditBiometrics } from "@/lib/validators";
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

export function CropStudioClient() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imageResult, setImageResult] = useState<NormalizedImageResult | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAutoAligning, setIsAutoAligning] = useState(false);
  const [alignSuccess, setAlignSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [glassesWarning, setGlassesWarning] = useState<{ isFail: boolean; message: string } | null>(null);

  const [targetSize, setTargetSize] = useState<600 | 1200>(600);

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

  const inspectGlasses = useCallback(async (img: HTMLImageElement) => {
    try {
      const bio = await auditBiometrics(img);
      if (bio.eyeglassesDetected) {
        setGlassesWarning({
          isFail: bio.eyeglassesStatus === "FAIL",
          message: bio.eyeglassesMessage || "Eyeglasses detected. Remove all glasses before submitting.",
        });
      } else {
        setGlassesWarning(null);
      }
    } catch {
      // Leave silent if model failed to load; Auto-Align reports model issues
    }
  }, []);

  const handleProcessFile = useCallback(
    async (file: File | Blob) => {
      setErrorMessage(null);
      setStatusMessage(null);
      setGlassesWarning(null);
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

        inspectGlasses(normalized.image);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to load image.";
        setErrorMessage(msg);
      }
    },
    [inspectGlasses]
  );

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

  useEffect(() => {
    if (!isFamilyDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFamilyDrawerOpen(false);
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
        setStatusMessage("Aligned head height to 59.5% and leveled eye tilt to 0.0°");
        await inspectGlasses(imageResult.image);
      } else {
        setErrorMessage("Could not detect facial landmarks clearly. Ensure the face is well-lit and directly facing the camera.");
      }
    } catch (err) {
      console.error("[Auto-Crop Error]", err);
      setErrorMessage("Face alignment model failed to load. Adjust framing with the manual controls.");
    } finally {
      setIsAutoAligning(false);
    }
  };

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
      setStatusMessage(`Exported ${targetSize}×${targetSize} JPEG (${res.sizeKb} KB)`);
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
      setStatusMessage("Exported 4×6 print sheet (6 photos at 300 DPI)");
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
      if (openModal) setIsFamilyDrawerOpen(true);
    } catch {
      setErrorMessage("Failed to queue family photo.");
    } finally {
      setIsSavingMember(false);
    }
  };

  const handleRemoveMember = (id: string) => {
    setFamilyMembers((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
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

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#dfdbd0]">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#14171d] tracking-[-0.02em] leading-[1.05]">
            Crop &amp; alignment studio
          </h1>
          <p className="text-sm sm:text-base text-[#3d434e] leading-relaxed">
            Auto-align facial landmarks, level head tilt to 0°, check for eyeglasses, export 600×600 or 1200×1200 px JPEGs under 240 KB, or build a family ZIP batch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsFamilyDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-medium rounded-md bg-white text-[#14171d] border border-[#848a94] hover:bg-[#ede9df] transition-colors"
          >
            <Users className="w-4 h-4 text-[#1b43a8]" strokeWidth={1.5} aria-hidden="true" />
            <span>Family packager ({familyMembers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            className="inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-medium rounded-md bg-[#14171d] hover:bg-[#1b43a8] text-[#f6f3ec] transition-colors"
          >
            <Camera className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Take photo</span>
          </button>
        </div>
      </div>

      {glassesWarning && (
        <div
          role="alert"
          className={cn(
            "p-4 rounded-xl border flex items-start gap-3 text-sm",
            glassesWarning.isFail
              ? "bg-[#fceef1] border-[#edc2cc] text-[#931a35]"
              : "bg-[#fef5e6] border-[#f0d5a2] text-[#8a4808]"
          )}
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold">
              {glassesWarning.isFail ? "Eyeglasses detected: photo will be rejected" : "Possible eyeglasses or lens glare detected"}
            </p>
            <p className="text-xs leading-relaxed">
              {glassesWarning.message}
            </p>
          </div>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="p-3.5 rounded-lg bg-[#fceef1] border border-[#edc2cc] text-[#931a35] text-sm flex items-center justify-between gap-3">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md hover:bg-[#f9dce2]"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}

      {statusMessage && (
        <div role="status" className="p-3.5 rounded-lg bg-[#eaf6f1] border border-[#b6dfce] text-[#0d5d43] text-sm flex items-center justify-between gap-3">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss status"
            className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md hover:bg-[#d5eee3]"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Balanced Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Optical Canvas Workbench */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border border-[#dfdbd0] rounded-xl bg-white overflow-hidden flex flex-col flex-1"
          >
            <div className="px-4 sm:px-5 h-14 bg-[#ede9df]/70 border-b border-[#dfdbd0] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums">
                <span className="font-medium text-[#14171d]">
                  {targetSize}×{targetSize} px
                </span>
                {alignSuccess && (
                  <span className="text-xs font-medium bg-[#eaf6f1] text-[#0d5d43] border border-[#b6dfce] px-2 py-0.5 rounded">
                    Aligned
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 bg-white border border-[#dfdbd0] p-1 rounded-md" role="group" aria-label="Export resolution">
                <button
                  type="button"
                  aria-pressed={targetSize === 600}
                  onClick={() => setTargetSize(600)}
                  className={cn(
                    "px-3 h-8 text-xs font-medium rounded transition-colors tabular-nums",
                    targetSize === 600
                      ? "bg-[#14171d] text-[#f6f3ec]"
                      : "bg-white text-[#3d434e] hover:bg-[#ede9df]"
                  )}
                >
                  600×600
                </button>
                <button
                  type="button"
                  aria-pressed={targetSize === 1200}
                  onClick={() => setTargetSize(1200)}
                  className={cn(
                    "px-3 h-8 text-xs font-medium rounded transition-colors tabular-nums",
                    targetSize === 1200
                      ? "bg-[#14171d] text-[#f6f3ec]"
                      : "bg-white text-[#3d434e] hover:bg-[#ede9df]"
                  )}
                >
                  1200×1200 HD
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 bg-[#14171d] flex-1 flex flex-col items-center justify-center">
              <div className="relative aspect-square w-full max-w-[460px] rounded overflow-hidden bg-[#1e232c] border border-white/10 flex items-center justify-center select-none">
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
                          <rect x="0" y="30" width="600" height="90" fill="#0d5d43" fillOpacity="0.10" stroke="#34d399" strokeWidth="1.5" strokeDasharray="4 4" />
                          <text x="12" y="52" fill="#0d5d43" fontSize="14" fontWeight="500" fontFamily="monospace">Crown zone 50%–69%</text>

                          <rect x="0" y="186" width="600" height="78" fill="#1b43a8" fillOpacity="0.10" stroke="#1b43a8" strokeWidth="1.5" />
                          <text x="12" y="208" fill="#1b43a8" fontSize="14" fontWeight="500" fontFamily="monospace">Eye band 56%–69%</text>
                          <line x1="0" y1="225" x2="600" y2="225" stroke="#1b43a8" strokeWidth="1.5" strokeDasharray="4 4" />

                          <line x1="0" y1="387" x2="600" y2="387" stroke="#0d5d43" strokeWidth="1.5" strokeDasharray="4 4" />
                          <text x="12" y="410" fill="#0d5d43" fontSize="14" fontWeight="500" fontFamily="monospace">Chin line 59.5%</text>

                          <line x1="300" y1="0" x2="300" y2="600" stroke="#64748b" strokeWidth="1" strokeDasharray="6 6" opacity="0.7" />
                        </>
                      )}

                      {showOval && (
                        <ellipse cx="300" cy="225" rx="130" ry="175" fill="none" stroke="#1b43a8" strokeWidth="2" strokeDasharray="8 6" opacity="0.85" />
                      )}
                    </svg>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="relative w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#f6f3ec] hover:bg-white/5 transition-colors gap-3"
                  >
                    {/* Calibrated corner reticle ticks */}
                    <span aria-hidden="true" className="absolute top-5 left-5 w-5 h-5 border-t-2 border-l-2 border-[#f6f3ec]/35" />
                    <span aria-hidden="true" className="absolute top-5 right-5 w-5 h-5 border-t-2 border-r-2 border-[#f6f3ec]/35" />
                    <span aria-hidden="true" className="absolute bottom-5 left-5 w-5 h-5 border-b-2 border-l-2 border-[#f6f3ec]/35" />
                    <span aria-hidden="true" className="absolute bottom-5 right-5 w-5 h-5 border-b-2 border-r-2 border-[#f6f3ec]/35" />
                    <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-25" viewBox="0 0 400 400" aria-hidden="true">
                      <line x1="200" y1="40" x2="200" y2="360" stroke="#f6f3ec" strokeWidth="1" strokeDasharray="4 6" />
                      <rect x="0" y="124" width="400" height="52" fill="#f6f3ec" fillOpacity="0.06" />
                      <ellipse cx="200" cy="175" rx="82" ry="110" fill="none" stroke="#f6f3ec" strokeWidth="1.25" strokeDasharray="6 5" />
                    </svg>

                    <div className="relative z-10 w-12 h-12 rounded-md border border-white/15 bg-white/10 text-[#f6f3ec] flex items-center justify-center">
                      <Upload className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <div className="relative z-10 space-y-1">
                      <p className="text-base font-medium text-[#f6f3ec]">Choose or drop a photo to crop</p>
                      <p className="text-xs text-[#c7cdd8]">Accepts JPEG, PNG, Apple HEIC, and WebP</p>
                    </div>
                  </button>
                )}
              </div>

              <div className="mt-3 w-full max-w-[460px] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#c7cdd8] tabular-nums">
                <span>Drag image to pan</span>
                <span>Head 50%–69% · Eyes 56%–69%</span>
              </div>
            </div>

            <div className="px-4 sm:px-5 py-3 bg-[#f6f3ec] border-t border-[#dfdbd0] flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                aria-pressed={showGuides}
                onClick={() => setShowGuides(!showGuides)}
                className={cn(
                  "px-3.5 min-h-[40px] rounded-md border font-medium transition-colors",
                  showGuides
                    ? "bg-[#ecf1fb] border-[#9bb4e8] text-[#1b43a8]"
                    : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                )}
              >
                Measurement lines
              </button>

              <button
                type="button"
                aria-pressed={showOval}
                onClick={() => setShowOval(!showOval)}
                className={cn(
                  "px-3.5 min-h-[40px] rounded-md border font-medium transition-colors",
                  showOval
                    ? "bg-[#ecf1fb] border-[#9bb4e8] text-[#1b43a8]"
                    : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                )}
              >
                Head oval
              </button>

              {imageResult && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 min-h-[40px] rounded-md border border-[#848a94] bg-white text-[#14171d] hover:bg-[#ede9df] font-medium transition-colors ml-auto"
                >
                  Replace photo
                </button>
              )}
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
        </div>

        {/* Right: Calibration & Export Controls */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded-xl bg-[#ede9df]/70 border border-[#dfdbd0] space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[#14171d]">
                Automatic biometric alignment
              </h2>
              <p className="text-xs text-[#3d434e] leading-relaxed">
                Centers nose axis, sets head height to 59.5%, places pupils at 62.5% from bottom, levels head tilt, and checks for eyeglasses.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAutoAlign}
              disabled={!imageResult || isAutoAligning}
              className="w-full px-4 min-h-[44px] rounded-md bg-[#1b43a8] hover:bg-[#16368a] disabled:bg-[#dfdbd0] disabled:text-[#5c626e] text-white font-medium text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <Crosshair className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>{isAutoAligning ? "Detecting landmarks..." : "Auto-align & crop to spec"}</span>
            </button>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#dfdbd0] space-y-4 flex-1">
            <h2 className="text-sm font-semibold text-[#14171d] flex items-center gap-2 pb-3 border-b border-[#dfdbd0]">
              <Sliders className="w-4 h-4 text-[#1b43a8]" strokeWidth={1.5} aria-hidden="true" />
              <span>Manual fine-tuning</span>
            </h2>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-[#14171d]">
                <label htmlFor="crop-zoom-slider">Zoom scale</label>
                <span className="font-mono text-[#3d434e] tabular-nums">{zoom.toFixed(2)}×</span>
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
                className="w-full accent-[#1b43a8] h-2"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-[#14171d]">
                <label htmlFor="crop-tilt-slider">Fine level rotation</label>
                <span className="font-mono text-[#3d434e] tabular-nums">{totalRotation.toFixed(1)}°</span>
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
                className="w-full accent-[#1b43a8] h-2"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBaseRotation((r) => (r - 90) % 360)}
                disabled={!imageResult}
                className="min-h-[40px] px-3 rounded-md border border-[#848a94] bg-white text-[#14171d] text-xs font-medium hover:bg-[#ede9df] transition-colors inline-flex items-center justify-center gap-1 disabled:opacity-45 disabled:border-[#dfdbd0]"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>90° left</span>
              </button>

              <button
                type="button"
                onClick={() => setBaseRotation((r) => (r + 90) % 360)}
                disabled={!imageResult}
                className="min-h-[40px] px-3 rounded-md border border-[#848a94] bg-white text-[#14171d] text-xs font-medium hover:bg-[#ede9df] transition-colors inline-flex items-center justify-center gap-1 disabled:opacity-45 disabled:border-[#dfdbd0]"
              >
                <RotateCw className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>90° right</span>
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
                className="min-h-[40px] px-3 rounded-md border border-[#848a94] bg-white text-[#14171d] text-xs font-medium hover:bg-[#ede9df] transition-colors disabled:opacity-45 disabled:border-[#dfdbd0]"
              >
                Reset
              </button>
            </div>

            <div className="pt-4 border-t border-[#dfdbd0] space-y-3">
              <label htmlFor="crop-clean-bg" className="flex items-center gap-2.5 min-h-[32px]">
                <input
                  id="crop-clean-bg"
                  type="checkbox"
                  checked={enableBgLightener}
                  onChange={(e) => setEnableBgLightener(e.target.checked)}
                  className="w-4 h-4 accent-[#1b43a8] rounded"
                />
                <span className="text-xs font-medium text-[#14171d]">
                  White background exposure lightener
                </span>
              </label>

              {enableBgLightener && (
                <div className="space-y-1.5 pl-6">
                  <div className="flex items-center justify-between text-xs font-mono text-[#3d434e] tabular-nums">
                    <label htmlFor="crop-luma-threshold">Luminance threshold</label>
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
                    className="w-full accent-[#1b43a8] h-2"
                  />
                  <p className="text-xs text-[#5c626e] leading-snug">
                    Lifts neutral off-white wall shadows while preserving hair and collar edges.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#dfdbd0] space-y-3">
            <div className="p-3.5 rounded-lg bg-[#f6f3ec] border border-[#dfdbd0] flex items-center justify-between text-xs">
              <div>
                <span className="text-[#5c626e] block">Output target</span>
                <span className="font-mono font-medium text-[#14171d] tabular-nums">
                  {targetSize}×{targetSize} px (1:1)
                </span>
              </div>
              <div className="text-right">
                <span className="text-[#5c626e] block">Estimated size</span>
                <span className="font-mono font-medium text-[#0d5d43] tabular-nums">
                  {compressedResult ? `${compressedResult.sizeKb} KB (< 240 KB)` : "Waiting for photo"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadSingle}
              disabled={!imageResult || isExporting}
              className="w-full px-4 min-h-[44px] rounded-md bg-[#1b43a8] hover:bg-[#16368a] disabled:bg-[#dfdbd0] disabled:text-[#5c626e] text-white font-medium text-sm transition-colors inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Download {targetSize}×{targetSize} JPEG</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPrintSheet}
              disabled={!imageResult || isExporting}
              className="w-full px-4 min-h-[44px] rounded-md bg-white text-[#14171d] border border-[#848a94] hover:bg-[#ede9df] font-medium text-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-45 disabled:border-[#dfdbd0]"
            >
              <Printer className="w-4 h-4 text-[#3d434e]" strokeWidth={1.5} aria-hidden="true" />
              <span>4×6&quot; print sheet (6 photos)</span>
            </button>

            <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleAddToFamilyQueue(true)}
                disabled={!imageResult || isSavingMember}
                className="px-3 min-h-[44px] rounded-md bg-[#f6f3ec] text-[#14171d] border border-[#848a94] hover:bg-[#ede9df] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 disabled:border-[#dfdbd0]"
              >
                <Plus className="w-3.5 h-3.5 text-[#1b43a8]" strokeWidth={1.5} aria-hidden="true" />
                <span>{isSavingMember ? "Saving..." : "Queue family pack"}</span>
              </button>

              <button
                type="button"
                onClick={handleSendToChecker}
                disabled={!imageResult}
                className="px-3 min-h-[44px] rounded-md bg-white text-[#14171d] border border-[#848a94] hover:bg-[#ede9df] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 disabled:border-[#dfdbd0]"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0d5d43]" strokeWidth={1.5} aria-hidden="true" />
                <span>Run 13-point audit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <CameraCapture
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(blob) => handleProcessFile(blob)}
      />

      {isFamilyDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="family-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14171d]/75"
          onClick={() => setIsFamilyDrawerOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-xl bg-white border border-[#dfdbd0] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#dfdbd0]">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#1b43a8]" strokeWidth={1.5} aria-hidden="true" />
                <h2 id="family-modal-title" className="text-base font-semibold text-[#14171d]">
                  Family batch photo packager
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFamilyDrawerOpen(false)}
                aria-label="Close family packager"
                className="min-w-[44px] min-h-[44px] -my-2 -mr-2 inline-flex items-center justify-center rounded-md text-[#5c626e] hover:text-[#14171d] hover:bg-[#ede9df]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 rounded-lg bg-[#f6f3ec] border border-[#dfdbd0] space-y-3">
              <p className="text-xs font-medium text-[#14171d]">
                Add current calibrated photo as:
              </p>

              <div className="grid grid-cols-3 gap-2 text-xs">
                {(["Principal", "Spouse", "Child"] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={selectedRole === role}
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "min-h-[40px] px-3 rounded-md border text-xs font-medium transition-colors",
                      selectedRole === role
                        ? "bg-[#1b43a8] border-[#1b43a8] text-white"
                        : "bg-white border-[#848a94] text-[#14171d] hover:bg-[#ede9df]"
                    )}
                  >
                    {role}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <label htmlFor="family-member-name" className="block text-xs font-medium text-[#3d434e]">
                  Applicant name (used in exported filename)
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    id="family-member-name"
                    type="text"
                    placeholder="Applicant full name"
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    className="flex-1 px-3 min-h-[44px] text-sm rounded-md border border-[#848a94] bg-white text-[#14171d]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddToFamilyQueue(false)}
                    disabled={!imageResult || isSavingMember}
                    className="px-4 min-h-[44px] rounded-md text-xs font-medium bg-[#1b43a8] text-white hover:bg-[#16368a] transition-colors disabled:bg-[#dfdbd0] disabled:text-[#5c626e] shrink-0"
                  >
                    {isSavingMember ? "Saving..." : "Save photo"}
                  </button>
                </div>
                {!imageResult && (
                  <p className="text-xs text-[#5c626e]">
                    Load and frame a photo in Crop Studio first before saving to the queue.
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-medium text-[#5c626e]">
                Queued members ({familyMembers.length})
              </h3>

              {familyMembers.length === 0 ? (
                <p className="text-xs text-[#5c626e] py-6 text-center border border-dashed border-[#dfdbd0] rounded-lg bg-[#f6f3ec]">
                  No family photos queued yet. Load a photo and click Save photo.
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {familyMembers.map((m, idx) => (
                    <div
                      key={m.id}
                      className="p-2.5 rounded-md bg-[#f6f3ec] border border-[#dfdbd0] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={m.previewUrl}
                          alt={`${m.fullName} thumbnail`}
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded object-cover border border-[#dfdbd0] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#14171d] truncate">
                            {idx + 1}. {m.fullName}
                          </p>
                          <p className="text-xs text-[#5c626e] font-mono tabular-nums">
                            {m.role} · 600×600 JPEG
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveMember(m.id)}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#5c626e] hover:text-[#931a35] rounded-md transition-colors"
                        aria-label={`Remove ${m.fullName}`}
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#dfdbd0] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleClearFamilyQueue}
                disabled={familyMembers.length === 0}
                className="px-3 min-h-[44px] text-xs font-medium text-[#5c626e] hover:text-[#931a35] disabled:opacity-40"
              >
                Clear queue
              </button>

              <button
                type="button"
                onClick={handleDownloadFamilyZip}
                disabled={familyMembers.length === 0 || isExporting || isSavingMember}
                className="px-5 min-h-[44px] rounded-md text-sm font-medium bg-[#1b43a8] hover:bg-[#16368a] disabled:bg-[#dfdbd0] disabled:text-[#5c626e] text-white transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span>{isExporting ? "Packaging..." : "Download family ZIP"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
