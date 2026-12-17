"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Upload,
  Camera,
  Crosshair,
  RotateCw,
  RotateCcw,
  Download,
  Printer,
  Check,
  X,
  RefreshCw,
} from "lucide-react";
import confetti from "canvas-confetti";
import { convertToStandardImage, type NormalizedImageResult } from "@/lib/image/heic-converter";
import { calculateAutoCrop } from "@/lib/image/auto-crop";
import { applyBackgroundLightener } from "@/lib/image/bg-lightener";
import { compressToDVSpec, generate4x6PrintSheet } from "@/lib/image/exporter";
import { runFullPhotoAudit } from "@/lib/validators";
import type { FullAuditReport } from "@/lib/validators/types";
import { CameraCapture } from "@/components/tools/CameraCapture";

export function PhotoWorkbenchClient() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imageResult, setImageResult] = useState<NormalizedImageResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [zoom, setZoom] = useState(1.0);
  const [baseRotation, setBaseRotation] = useState(0);
  const [tiltRotation, setTiltRotation] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [showOval, setShowOval] = useState(true);
  const [enableBgLightener, setEnableBgLightener] = useState(false);
  const [isAutoAligning, setIsAutoAligning] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const [auditReport, setAuditReport] = useState<FullAuditReport | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditTargetLabel, setAuditTargetLabel] = useState<"raw" | "calibrated">("raw");

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const auditGenerationRef = useRef(0);

  const totalRotation = baseRotation + tiltRotation;

  const buildCalibratedCanvas = useCallback(
    (img: HTMLImageElement, rotDeg: number, z: number, px: number, py: number, cleanBg: boolean): HTMLCanvasElement | null => {
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = 600;
      exportCanvas.height = 600;
      const ctx = exportCanvas.getContext("2d");
      if (!ctx) return null;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, 600, 600);

      ctx.save();
      ctx.translate(300, 300);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.translate(-300, -300);
      ctx.translate(px, py);
      ctx.scale(z, z);
      ctx.drawImage(img, 0, 0);
      ctx.restore();

      if (cleanBg) {
        applyBackgroundLightener(ctx, 600, 600, { lumaThreshold: 215 });
      }
      return exportCanvas;
    },
    []
  );

  const evaluateCalibratedOutput = useCallback(
    async (img: HTMLImageElement, rotDeg: number, z: number, px: number, py: number, cleanBg: boolean) => {
      const genId = ++auditGenerationRef.current;
      setIsAuditing(true);
      try {
        const exportCanvas = buildCalibratedCanvas(img, rotDeg, z, px, py, cleanBg);
        if (!exportCanvas) return;

        const compressed = await compressToDVSpec(exportCanvas, 600);
        const objectUrl = URL.createObjectURL(compressed.blob);
        try {
          const calibratedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
            const temp = new window.Image();
            temp.onload = () => resolve(temp);
            temp.onerror = () => reject(new Error("Failed to read calibrated canvas"));
            temp.src = objectUrl;
          });
          const report = await runFullPhotoAudit(compressed.blob, calibratedImg);
          if (auditGenerationRef.current === genId) {
            setAuditReport(report);
            setAuditTargetLabel("calibrated");
          }
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      } catch (e) {
        console.warn("[Live Audit] Failed:", e);
      } finally {
        if (auditGenerationRef.current === genId) {
          setIsAuditing(false);
        }
      }
    },
    [buildCalibratedCanvas]
  );

  const handleProcessFile = useCallback(
    async (file: File | Blob) => {
      setIsProcessing(true);
      setErrorMessage(null);
      setExportMessage(null);

      try {
        const normalized = await convertToStandardImage(file);
        const w = normalized.width;
        const h = normalized.height;
        const initialScale = Math.min(600 / w, 600 / h);
        const initPanX = (600 - w * initialScale) / 2;
        const initPanY = (600 - h * initialScale) / 2;

        setImageResult(normalized);
        setZoom(initialScale);
        setBaseRotation(0);
        setTiltRotation(0);
        setPanX(initPanX);
        setPanY(initPanY);
        setAuditTargetLabel("calibrated");

        await evaluateCalibratedOutput(normalized.image, 0, initialScale, initPanX, initPanY, enableBgLightener);
      } catch (err: unknown) {
        console.error("[Ingestion Error]", err);
        const msg = err instanceof Error ? err.message : "Failed to load image. Please choose a valid JPEG, PNG, WebP, or HEIC photo.";
        setErrorMessage(msg);
      } finally {
        setIsProcessing(false);
      }
    },
    [enableBgLightener, evaluateCalibratedOutput]
  );

  const handleLoadSample = async () => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/images/reference/ref_tilted_head.jpg");
      if (!response.ok) throw new Error("Sample photo unavailable");
      const blob = await response.blob();
      await handleProcessFile(blob);
    } catch {
      setErrorMessage("Could not load sample portrait. Please choose a photo from your device.");
      setIsProcessing(false);
    }
  };

  const handleAutoAlign = async () => {
    if (!imageResult?.image) return;
    setIsAutoAligning(true);
    setErrorMessage(null);
    setExportMessage(null);

    try {
      const result = await calculateAutoCrop(imageResult.image, 600);
      if (result) {
        setBaseRotation(0);
        setTiltRotation(result.rotationDegrees);
        setZoom(result.scale);
        setPanX(result.panX);
        setPanY(result.panY);

        await evaluateCalibratedOutput(
          imageResult.image,
          result.rotationDegrees,
          result.scale,
          result.panX,
          result.panY,
          enableBgLightener
        );

        confetti({
          particleCount: 28,
          spread: 45,
          origin: { y: 0.65 },
          colors: ["#1D4ED8", "#059669"],
        });
      } else {
        setErrorMessage("No face detected automatically. Adjust zoom, tilt, and pan manually inside the eye band.");
      }
    } catch (err) {
      console.warn("[Auto-Crop] Fallback to manual:", err);
      setErrorMessage("Face alignment model could not load. Use the manual zoom and rotation controls below.");
    } finally {
      setIsAutoAligning(false);
    }
  };

  const renderCanvas = useCallback(() => {
    if (!canvasRef.current || !imageResult?.image) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 600;
    canvas.height = 600;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 600, 600);

    ctx.save();
    ctx.translate(300, 300);
    ctx.rotate((totalRotation * Math.PI) / 180);
    ctx.translate(-300, -300);
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);
    ctx.drawImage(imageResult.image, 0, 0);
    ctx.restore();

    if (enableBgLightener) {
      applyBackgroundLightener(ctx, 600, 600, { lumaThreshold: 215 });
    }

    if (showOval) {
      ctx.save();
      ctx.fillStyle = "rgba(6, 182, 212, 0.12)";
      ctx.fillRect(0, 186, 600, 78);
      ctx.strokeStyle = "rgba(6, 182, 212, 0.8)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(0, 186, 600, 78);

      ctx.strokeStyle = "rgba(15, 23, 42, 0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(300, 0);
      ctx.lineTo(300, 600);
      ctx.stroke();

      ctx.strokeStyle = "rgba(29, 78, 216, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(300, 275, 115, 150, 0, 0, 2 * Math.PI);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = "#0369a1";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillText("EYE LEVEL (56% - 69%)", 14, 230);

      ctx.fillStyle = "#1d4ed8";
      ctx.fillText("HEAD TOP (MAX 69%)", 14, 130);
      ctx.fillText("CHIN (MIN 50%)", 14, 422);
      ctx.restore();
    }
  }, [imageResult, totalRotation, panX, panY, zoom, enableBgLightener, showOval]);

  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  useEffect(() => {
    if (!imageResult?.image) return;
    const timer = setTimeout(() => {
      evaluateCalibratedOutput(imageResult.image, totalRotation, zoom, panX, panY, enableBgLightener);
    }, 350);
    return () => clearTimeout(timer);
  }, [imageResult, totalRotation, zoom, panX, panY, enableBgLightener, evaluateCalibratedOutput]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = 600 / (rect.width || 600);
    const scaleY = 600 / (rect.height || 600);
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
    const scaleX = 600 / (rect.width || 600);
    const scaleY = 600 / (rect.height || 600);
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

  const handleDownloadPhoto = async () => {
    if (!imageResult?.image) return;
    setIsExporting(true);
    setExportMessage(null);

    try {
      const exportCanvas = buildCalibratedCanvas(
        imageResult.image,
        totalRotation,
        zoom,
        panX,
        panY,
        enableBgLightener
      );
      if (!exportCanvas) return;

      const compressed = await compressToDVSpec(exportCanvas, 600);
      const url = URL.createObjectURL(compressed.blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "dv_lottery_photo_600x600.jpg";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportMessage(`Exported dv_lottery_photo_600x600.jpg (${compressed.sizeKb} KB, under 240 KB limit).`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown export error";
      setErrorMessage("Export failed: " + msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPrintSheet = async () => {
    if (!imageResult?.image) return;
    setIsExporting(true);

    try {
      const exportCanvas = buildCalibratedCanvas(
        imageResult.image,
        totalRotation,
        zoom,
        panX,
        panY,
        enableBgLightener
      );
      if (!exportCanvas) return;

      const sheetBlob = await generate4x6PrintSheet(exportCanvas);
      const url = URL.createObjectURL(sheetBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "dv_photo_4x6_print_sheet.jpg";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportMessage("Exported dv_photo_4x6_print_sheet.jpg (6 photos at 300 DPI).");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Print sheet error";
      setErrorMessage("Failed to create print sheet: " + msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    setImageResult(null);
    setAuditReport(null);
    setExportMessage(null);
    setErrorMessage(null);
    setBaseRotation(0);
    setTiltRotation(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const getDiagnosticStatus = (id: string): { status: "Pending" | "Pass" | "Fail" | "Warn"; value?: string } => {
    if (!auditReport) return { status: "Pending" };
    const check = auditReport.allChecks.find((c) => c.id === id);
    if (!check) return { status: "Pending" };
    if (check.status === "PASS") return { status: "Pass", value: check.value };
    if (check.status === "WARNING") return { status: "Warn", value: check.value };
    return { status: "Fail", value: check.value };
  };

  const diagnosticItems = [
    {
      label: "Dimensions & Aspect Ratio",
      rule: "1:1 square, 600×600 px to 1200×1200 px",
      state: getDiagnosticStatus("CHK-03"),
    },
    {
      label: "File Size Limit",
      rule: "JPEG file at or under 240 KB (245,760 B)",
      state: getDiagnosticStatus("CHK-02"),
    },
    {
      label: "File Format Signature",
      rule: "Standard baseline JPEG (FF D8 FF)",
      state: getDiagnosticStatus("CHK-01"),
    },
    {
      label: "Color Depth (24-bit sRGB)",
      rule: "Full color portrait; grayscale rejected",
      state: getDiagnosticStatus("CHK-05"),
    },
    {
      label: "Background Uniformity",
      rule: "Plain white or off-white without shadows",
      state: getDiagnosticStatus("CHK-10"),
    },
    {
      label: "Head & Eye Alignment",
      rule: "Head 50% to 69%; eyes 56% to 69% from bottom",
      state: getDiagnosticStatus("CHK-06"),
    },
  ];

  const renderStatusStamp = (status: "Pending" | "Pass" | "Fail" | "Warn") => {
    if (status === "Pass") {
      return (
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0] shrink-0">
          PASS
        </span>
      );
    }
    if (status === "Fail") {
      return (
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#fff1f2] text-[#9f1239] border border-[#fecdd3] shrink-0">
          FAIL
        </span>
      );
    }
    if (status === "Warn") {
      return (
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#fffbeb] text-[#92400e] border border-[#fde68a] shrink-0">
          WARN
        </span>
      );
    }
    return (
      <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-sm bg-[#f4f2ec] text-[#475569] border border-[#ddd8ce] shrink-0">
        READY
      </span>
    );
  };

  return (
    <>
      {errorMessage && (
        <div
          role="alert"
          className="p-4 rounded-md bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-sm flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss alert"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -my-2 -mr-2 text-[#92400e] hover:bg-[#fef3c7] rounded-md transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <section
        aria-label="Photo calibration workbench"
        className="grid grid-cols-1 lg:grid-cols-12 border border-[#ddd8ce] rounded-lg bg-white overflow-hidden"
      >
        <div className="lg:col-span-7 flex flex-col">
          <div className="px-4 sm:px-6 py-3.5 bg-[#f4f2ec] border-b border-[#ddd8ce] flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#0f172a] tracking-tight">
              Photo Calibration Workbench
            </h2>
            <span className="font-mono text-xs px-2.5 py-1 rounded-sm bg-white text-[#334155] border border-[#ddd8ce]">
              {isProcessing
                ? "Decoding..."
                : imageResult
                ? `${imageResult.width}×${imageResult.height} loaded`
                : "Awaiting photo"}
            </span>
          </div>

          <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
            {!imageResult ? (
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="relative border border-dashed border-[#7c8594] rounded-md p-6 sm:p-12 text-center bg-[#fcfbf9] flex flex-col items-center justify-center min-h-[380px]"
              >
                <span aria-hidden="true" className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-[#0f172a]/35" />
                <span aria-hidden="true" className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-[#0f172a]/35" />
                <span aria-hidden="true" className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-[#0f172a]/35" />
                <span aria-hidden="true" className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-[#0f172a]/35" />

                <input
                  id="home-photo-input"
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

                {isProcessing ? (
                  <div className="space-y-2 py-6" role="status">
                    <p className="text-base font-semibold text-[#0f172a]">
                      Reading photo into browser memory...
                    </p>
                    <p className="text-xs text-[#475569]">
                      Processing runs locally on your device.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-md border border-[#ddd8ce] bg-white text-[#1d4ed8] flex items-center justify-center mb-4">
                      <Upload className="w-5 h-5" aria-hidden="true" />
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-[#0f172a] mb-1.5">
                      Drop a portrait here or choose from your device
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] mb-6 max-w-md">
                      Accepts JPEG, PNG, WebP, or Apple HEIC. Exports a clean 600×600 px JPEG under 240 KB.
                    </p>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold transition-colors"
                      >
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        <span>Choose Photo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md border border-[#7c8594] bg-white text-[#0f172a] text-sm font-semibold hover:bg-[#f4f2ec] transition-colors"
                      >
                        <Camera className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                        <span>Use Camera</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleLoadSample}
                      className="mt-4 inline-flex items-center justify-center px-3 min-h-[44px] text-xs font-semibold text-[#1d4ed8] hover:underline"
                    >
                      Load sample portrait to test alignment
                    </button>

                    <div className="mt-6 pt-5 border-t border-[#ddd8ce] w-full max-w-md flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-[#334155]">
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                        <span>Neutral expression</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                        <span>Plain white wall</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                        <span>No glasses</span>
                      </span>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ddd8ce]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoAlign}
                      disabled={isAutoAligning}
                      className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      <Crosshair className="w-4 h-4" aria-hidden="true" />
                      <span>{isAutoAligning ? "Aligning..." : "Auto-Align"}</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={showOval}
                      onClick={() => setShowOval(!showOval)}
                      className={`px-3.5 min-h-[44px] rounded-md text-xs sm:text-sm font-medium border transition-colors ${
                        showOval
                          ? "bg-[#eff6ff] text-[#1d4ed8] border-[#93c5fd]"
                          : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
                      }`}
                    >
                      Oval {showOval ? "On" : "Off"}
                    </button>

                    <button
                      type="button"
                      aria-pressed={enableBgLightener}
                      onClick={() => setEnableBgLightener(!enableBgLightener)}
                      className={`px-3.5 min-h-[44px] rounded-md text-xs sm:text-sm font-medium border transition-colors ${
                        enableBgLightener
                          ? "bg-[#ecfdf5] text-[#065f46] border-[#6ee7b7]"
                          : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
                      }`}
                      title="Whiten off-white wall shadows gently"
                    >
                      Clean BG {enableBgLightener ? "On" : "Off"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-md text-xs sm:text-sm font-medium text-[#334155] hover:text-[#0f172a] hover:bg-[#f4f2ec] transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Upload New</span>
                  </button>
                </div>

                <div className="bg-[#0f172a] p-4 sm:p-5 rounded-md flex flex-col items-center">
                  <div className="relative w-full max-w-[380px] aspect-square border border-[#334155] bg-white overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      aria-label="Interactive 600 by 600 photo crop canvas. Drag to reposition."
                      className="cursor-grab active:cursor-grabbing w-full h-full touch-none block"
                    />
                  </div>
                  <div className="mt-2.5 w-full max-w-[380px] flex items-center justify-between text-[11px] font-mono text-[#cbd5e1]">
                    <span>Drag canvas to pan</span>
                    <span>600 × 600 PX TARGET</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-medium text-[#0f172a]">
                      <label htmlFor="home-zoom-slider">
                        Zoom: <span className="font-mono">{Math.round(zoom * 100)}%</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setZoom(1.0)}
                        className="text-[#1d4ed8] font-semibold hover:underline min-h-[32px] px-1"
                      >
                        100%
                      </button>
                    </div>
                    <input
                      id="home-zoom-slider"
                      type="range"
                      min="0.1"
                      max="2.5"
                      step="0.01"
                      value={Math.min(2.5, Math.max(0.1, zoom))}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full accent-[#1d4ed8] h-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-medium text-[#0f172a]">
                      <label htmlFor="home-tilt-slider">
                        Tilt: <span className="font-mono">{totalRotation.toFixed(1)}°</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setBaseRotation(0);
                          setTiltRotation(0);
                        }}
                        className="text-[#1d4ed8] font-semibold hover:underline min-h-[32px] px-1"
                      >
                        0°
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBaseRotation((r) => (r - 90) % 360)}
                        aria-label="Rotate 90 degrees left"
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border border-[#7c8594] bg-white text-[#0f172a] hover:bg-[#fcfbf9] transition-colors shrink-0"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <input
                        id="home-tilt-slider"
                        type="range"
                        min="-30"
                        max="30"
                        step="0.1"
                        value={Math.min(30, Math.max(-30, tiltRotation))}
                        onChange={(e) => setTiltRotation(parseFloat(e.target.value))}
                        className="w-full accent-[#1d4ed8] h-2"
                      />
                      <button
                        type="button"
                        onClick={() => setBaseRotation((r) => (r + 90) % 360)}
                        aria-label="Rotate 90 degrees right"
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border border-[#7c8594] bg-white text-[#0f172a] hover:bg-[#fcfbf9] transition-colors shrink-0"
                      >
                        <RotateCw className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPhoto}
                    disabled={isExporting}
                    className="sm:flex-1 inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white font-semibold text-sm transition-colors disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{isExporting ? "Exporting..." : "Download 600×600 JPEG"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPrintSheet}
                    disabled={isExporting}
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md border border-[#7c8594] bg-white text-[#0f172a] hover:bg-[#f4f2ec] font-semibold text-sm transition-colors disabled:opacity-60"
                  >
                    <Printer className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                    <span>4×6 Print Sheet</span>
                  </button>
                </div>

                {exportMessage && (
                  <div
                    role="status"
                    className="p-3 rounded-md bg-[#ecfdf5] text-[#065f46] text-xs font-medium border border-[#a7f3d0]"
                  >
                    {exportMessage}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#ddd8ce] flex flex-col justify-between bg-[#fcfbf9]">
          <div>
            <div className="px-4 sm:px-6 py-3.5 bg-[#f4f2ec] border-b border-[#ddd8ce] flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#0f172a] tracking-tight">
                Compliance Diagnostic
              </h2>
              <span
                className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-sm border ${
                  !auditReport
                    ? "bg-white text-[#475569] border-[#ddd8ce]"
                    : isAuditing
                    ? "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]"
                    : auditReport.overallStatus === "PASS"
                    ? "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]"
                    : auditReport.overallStatus === "WARNING"
                    ? "bg-[#fffbeb] text-[#92400e] border-[#fde68a]"
                    : "bg-[#fff1f2] text-[#9f1239] border-[#fecdd3]"
                }`}
              >
                {!auditReport
                  ? "NO PHOTO"
                  : isAuditing
                  ? "AUDITING..."
                  : auditReport.overallStatus === "PASS"
                  ? "ALL CHECKS PASSED"
                  : auditReport.overallStatus === "WARNING"
                  ? "WARNINGS FOUND"
                  : "ISSUES FOUND"}
              </span>
            </div>

            <div className="px-4 sm:px-6 py-3 border-b border-[#ddd8ce] text-xs text-[#475569] flex items-center justify-between gap-2">
              <span>
                {auditReport && auditTargetLabel === "calibrated"
                  ? "Auditing live 600×600 calibrated output"
                  : "Load a photo to inspect 6 core biometric and file checks."}
              </span>
              <Link href="/checker" className="font-semibold text-[#1d4ed8] hover:underline shrink-0">
                Full 12-Point Audit
              </Link>
            </div>

            <div className="divide-y divide-[#ddd8ce]">
              {diagnosticItems.map((item) => (
                <div
                  key={item.label}
                  className="px-4 sm:px-6 py-3.5 flex items-start justify-between gap-3 bg-white"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-semibold text-[#0f172a]">
                      {item.label}
                    </div>
                    <div className="text-xs text-[#475569]">
                      {item.rule}
                    </div>
                    {item.state.value && (
                      <div className="font-mono text-[11px] text-[#334155] pt-0.5">
                        Measured: {item.state.value}
                      </div>
                    )}
                  </div>
                  {renderStatusStamp(item.state.status)}
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-6 border-t border-[#ddd8ce] bg-[#f4f2ec] text-xs text-[#334155] leading-relaxed">
            <strong className="text-[#0f172a]">How calibration works:</strong> Fit your portrait to the oval and eye band with Auto-Align or the sliders, then download the 600×600 JPEG. The diagnostic updates live against your export framing.
          </div>
        </div>
      </section>

      {isCameraOpen && (
        <CameraCapture
          isOpen={isCameraOpen}
          onCapture={(blob) => {
            setIsCameraOpen(false);
            handleProcessFile(blob);
          }}
          onClose={() => setIsCameraOpen(false)}
        />
      )}
    </>
  );
}
