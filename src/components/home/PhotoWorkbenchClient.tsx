"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Upload,
  Camera,
  Crosshair,
  RotateCw,
  RotateCcw,
  Download,
  Printer,
  AlertTriangle,
  X,
  RefreshCw,
} from "lucide-react";
import { convertToStandardImage, type NormalizedImageResult } from "@/lib/image/heic-converter";
import { calculateAutoCrop } from "@/lib/image/auto-crop";
import { applyBackgroundLightener } from "@/lib/image/bg-lightener";
import { compressToDVSpec, generate4x6PrintSheet } from "@/lib/image/exporter";
import { auditTechnicalRequirements, runFullPhotoAudit } from "@/lib/validators";
import type { FullAuditReport } from "@/lib/validators/types";
import { CameraCapture } from "@/components/tools/CameraCapture";

const SAMPLE_PHOTOS = [
  { label: "Glasses sample", path: "/images/reference/ref_eyeglasses.jpg" },
  { label: "Tilted sample", path: "/images/reference/ref_tilted_head.jpg" },
  { label: "Compliant sample", path: "/images/reference/ref_compliant.jpg" },
];

export function PhotoWorkbenchClient() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imageResult, setImageResult] = useState<NormalizedImageResult | null>(null);
  const [stageMessage, setStageMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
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
      setStageMessage("Checking file specs...");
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

          // Show instant technical results while MediaPipe landmarking runs
          const quickTech = await auditTechnicalRequirements(compressed.blob, calibratedImg);
          if (auditGenerationRef.current === genId) {
            setAuditReport({
              overallStatus: quickTech.checks.some((c) => c.status === "FAIL")
                ? "FAIL"
                : quickTech.checks.some((c) => c.status === "WARNING")
                ? "WARNING"
                : "PASS",
              passCount: quickTech.checks.filter((c) => c.status === "PASS").length,
              warningCount: quickTech.checks.filter((c) => c.status === "WARNING").length,
              failCount: quickTech.checks.filter((c) => c.status === "FAIL").length,
              technical: quickTech,
              allChecks: quickTech.checks,
              timestamp: new Date().toISOString(),
            });
            setStageMessage("Scanning face & glasses...");
          }

          const report = await runFullPhotoAudit(compressed.blob, calibratedImg);
          if (auditGenerationRef.current === genId) {
            setAuditReport(report);
            setStageMessage(null);
          }
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      } catch (e) {
        console.warn("[Live Audit] Failed:", e);
        if (auditGenerationRef.current === genId) {
          setStageMessage(null);
        }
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
      setStageMessage("Reading image...");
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
        setIsProcessing(false);

        await evaluateCalibratedOutput(normalized.image, 0, initialScale, initPanX, initPanY, enableBgLightener);
      } catch (err: unknown) {
        console.error("[Ingestion Error]", err);
        const msg = err instanceof Error ? err.message : "Failed to load image. Choose a valid JPEG, PNG, WebP, or HEIC photo.";
        setErrorMessage(msg);
        setStageMessage(null);
        setIsProcessing(false);
      }
    },
    [enableBgLightener, evaluateCalibratedOutput]
  );

  const handleLoadSample = async (path: string) => {
    setIsProcessing(true);
    setStageMessage("Loading specimen...");
    setErrorMessage(null);
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Sample photo unavailable");
      const blob = await response.blob();
      await handleProcessFile(blob);
    } catch {
      setErrorMessage("Could not load specimen photo. Choose an image from your device instead.");
      setStageMessage(null);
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
        setExportMessage("Head height and eye level aligned to target framing");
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
      ctx.fillStyle = "rgba(27, 67, 168, 0.08)";
      ctx.fillRect(0, 186, 600, 78);
      ctx.strokeStyle = "rgba(27, 67, 168, 0.72)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(0, 186, 600, 78);

      ctx.strokeStyle = "rgba(20, 23, 29, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(300, 0);
      ctx.lineTo(300, 600);
      ctx.stroke();

      ctx.strokeStyle = "rgba(27, 67, 168, 0.88)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(300, 275, 115, 150, 0, 0, 2 * Math.PI);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = "#1b43a8";
      ctx.font = "500 12px system-ui, sans-serif";
      ctx.fillText("Eye band 56% to 69%", 14, 229);
      ctx.fillText("Crown max 69%", 14, 130);
      ctx.fillText("Chin min 50%", 14, 422);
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

      setExportMessage(`Saved dv_lottery_photo_600x600.jpg (${compressed.sizeKb} KB, under 240 KB limit)`);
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

      setExportMessage("Saved dv_photo_4x6_print_sheet.jpg (6 photos at 300 DPI)");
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
    setStageMessage(null);
    setBaseRotation(0);
    setTiltRotation(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const getDiagnosticStatus = (id: string): { status: "Ready" | "Pass" | "Fail" | "Warn" | "Scanning"; value?: string } => {
    if (!auditReport) return { status: isAuditing ? "Scanning" : "Ready" };
    const check = auditReport.allChecks.find((c) => c.id === id);
    if (!check) return { status: isAuditing ? "Scanning" : "Ready" };
    if (check.status === "PASS") return { status: "Pass", value: check.value };
    if (check.status === "WARNING") return { status: "Warn", value: check.value };
    return { status: "Fail", value: check.value };
  };

  const diagnosticItems = [
    {
      label: "Eyeglasses & lenses",
      rule: "No prescription glasses, frames, tint, or glare",
      state: getDiagnosticStatus("CHK-13"),
    },
    {
      label: "Head & eye alignment",
      rule: "Head 50% to 69%; eyes 56% to 69% from bottom",
      state: getDiagnosticStatus("CHK-06"),
    },
    {
      label: "Background uniformity",
      rule: "Plain white or off-white without wall shadows",
      state: getDiagnosticStatus("CHK-10"),
    },
    {
      label: "Dimensions & ratio",
      rule: "Square 1:1, 600×600 to 1200×1200 px",
      state: getDiagnosticStatus("CHK-03"),
    },
    {
      label: "File size limit",
      rule: "Baseline JPEG at or under 240 KB",
      state: getDiagnosticStatus("CHK-02"),
    },
    {
      label: "File format signature",
      rule: "Genuine JPEG header (FF D8 FF)",
      state: getDiagnosticStatus("CHK-01"),
    },
    {
      label: "Color depth",
      rule: "24-bit sRGB color; grayscale rejected",
      state: getDiagnosticStatus("CHK-05"),
    },
  ];

  const eyeglassesAlert =
    auditReport?.biometric?.eyeglassesDetected
      ? {
          isFail: auditReport.biometric.eyeglassesStatus === "FAIL",
          message: auditReport.biometric.eyeglassesMessage || "Eyeglasses detected. Remove all glasses before submitting.",
        }
      : null;

  const renderStatusStamp = (status: "Ready" | "Pass" | "Fail" | "Warn" | "Scanning") => {
    const styles = {
      Pass: "bg-[#eaf6f1] text-[#0d5d43] border-[#b6dfce]",
      Fail: "bg-[#fceef1] text-[#931a35] border-[#edc2cc]",
      Warn: "bg-[#fef5e6] text-[#8a4808] border-[#f0d5a2]",
      Scanning: "bg-[#ecf1fb] text-[#1b43a8] border-[#c4d4f4]",
      Ready: "bg-[#ede9df] text-[#3d434e] border-[#dfdbd0]",
    };
    return (
      <span className={`font-mono text-xs font-medium px-2 py-0.5 rounded border shrink-0 tabular-nums ${styles[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <>
      {errorMessage && (
        <div
          role="alert"
          className="p-4 rounded-lg bg-[#fef5e6] border border-[#f0d5a2] text-[#8a4808] text-sm flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss alert"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -my-2 -mr-2 text-[#8a4808] hover:bg-[#fdecc8] rounded-md transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}

      {eyeglassesAlert && (
        <div
          role="alert"
          className={`p-4 rounded-lg border flex items-start gap-3 text-sm ${
            eyeglassesAlert.isFail
              ? "bg-[#fceef1] border-[#edc2cc] text-[#931a35]"
              : "bg-[#fef5e6] border-[#f0d5a2] text-[#8a4808]"
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="font-semibold">
              {eyeglassesAlert.isFail ? "Eyeglasses detected: photo will be rejected" : "Possible eyeglasses or lens glare detected"}
            </p>
            <p className="text-xs leading-relaxed">
              {eyeglassesAlert.message}
            </p>
          </div>
        </div>
      )}

      <section
        aria-label="Photo calibration workbench"
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        className={`grid grid-cols-1 lg:grid-cols-12 border rounded-xl bg-white overflow-hidden transition-colors ease-optical duration-150 ${
          isDragActive ? "border-[#1b43a8]" : "border-[#dfdbd0]"
        }`}
      >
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

        {/* Left: Optical Proof Sheet & Live Workbench */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="px-4 sm:px-6 h-12 bg-[#ede9df]/70 border-b border-[#dfdbd0] flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-[#14171d]">
              {imageResult ? "Live crop calibration" : "Optical proof sheet"}
            </h2>
            <span className="font-mono text-xs text-[#3d434e] tabular-nums">
              {stageMessage
                ? stageMessage
                : imageResult
                ? `${imageResult.width}×${imageResult.height} px loaded`
                : "Specimen preview"}
            </span>
          </div>

          <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-5">
            {!imageResult ? (
              <>
                {/* Optical darkroom proof sheet displaying real specimen */}
                <div className="relative rounded-lg bg-[#14171d] p-4 sm:p-6 flex flex-col items-center justify-center gap-4">
                  <div className="relative w-full max-w-[300px] sm:max-w-[320px] aspect-square rounded overflow-hidden bg-white">
                    <Image
                      src="/images/reference/ref_compliant.jpg"
                      alt="Sample compliant DV Lottery portrait aligned inside 600x600 calibration reticle"
                      width={320}
                      height={320}
                      priority
                      className="w-full h-full object-cover object-center"
                    />
                    {/* Calibrated eye band & oval reticle */}
                    <svg
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      viewBox="0 0 600 600"
                      aria-hidden="true"
                    >
                      <rect
                        x="0"
                        y="186"
                        width="600"
                        height="78"
                        fill="#1b43a8"
                        fillOpacity="0.10"
                      />
                      <line x1="0" y1="186" x2="600" y2="186" stroke="#1b43a8" strokeWidth="1.5" strokeDasharray="6 4" strokeOpacity="0.7" />
                      <line x1="0" y1="264" x2="600" y2="264" stroke="#1b43a8" strokeWidth="1.5" strokeDasharray="6 4" strokeOpacity="0.7" />
                      <line x1="300" y1="0" x2="300" y2="600" stroke="#14171d" strokeWidth="1" strokeOpacity="0.22" />
                      <ellipse
                        cx="300"
                        cy="265"
                        rx="124"
                        ry="168"
                        fill="none"
                        stroke="#1b43a8"
                        strokeWidth="2"
                        strokeDasharray="8 6"
                      />
                      {/* Corner L-tick reticles */}
                      <path d="M22 46V22H46" fill="none" stroke="#14171d" strokeWidth="2.5" strokeOpacity="0.7" />
                      <path d="M554 22H578V46" fill="none" stroke="#14171d" strokeWidth="2.5" strokeOpacity="0.7" />
                      <path d="M22 554V578H46" fill="none" stroke="#14171d" strokeWidth="2.5" strokeOpacity="0.7" />
                      <path d="M554 578H578V554" fill="none" stroke="#14171d" strokeWidth="2.5" strokeOpacity="0.7" />
                    </svg>
                  </div>

                  <div className="w-full max-w-[320px] flex items-center justify-between text-xs font-mono text-[#d4d8e0] tabular-nums">
                    <span>Head 59.5%</span>
                    <span>Eyes 62.5%</span>
                    <span>0.0° tilt</span>
                  </div>
                </div>

                {/* Action controls right below viewfinder */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isProcessing}
                      className="sm:flex-1 inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md bg-[#1b43a8] hover:bg-[#16368a] text-white text-sm font-medium transition-colors ease-optical duration-150 disabled:opacity-60"
                    >
                      <Upload className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>{isProcessing ? "Reading photo..." : "Choose photo to check"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      disabled={isProcessing}
                      className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md border border-[#848a94] bg-white text-[#14171d] text-sm font-medium hover:bg-[#ede9df] transition-colors ease-optical duration-150 disabled:opacity-60"
                    >
                      <Camera className="w-4 h-4 text-[#3d434e]" strokeWidth={1.5} aria-hidden="true" />
                      <span>Use camera</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#dfdbd0] text-xs text-[#5c626e]">
                    <span>Drop JPEG, PNG, WebP, or HEIC anywhere here, or test:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {SAMPLE_PHOTOS.map((sample) => (
                        <button
                          key={sample.path}
                          type="button"
                          onClick={() => handleLoadSample(sample.path)}
                          disabled={isProcessing}
                          className="px-2.5 min-h-[32px] rounded border border-[#dfdbd0] bg-[#f6f3ec] hover:bg-[#ede9df] hover:border-[#848a94] text-[#14171d] font-medium transition-colors ease-optical duration-150 disabled:opacity-50"
                        >
                          {sample.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#dfdbd0]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoAlign}
                      disabled={isAutoAligning}
                      className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-md bg-[#1b43a8] hover:bg-[#16368a] text-white text-sm font-medium transition-colors ease-optical duration-150 disabled:opacity-60"
                    >
                      <Crosshair className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>{isAutoAligning ? "Aligning..." : "Auto-align"}</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={showOval}
                      onClick={() => setShowOval(!showOval)}
                      className={`px-3.5 min-h-[44px] rounded-md text-sm font-medium border transition-colors ease-optical duration-150 ${
                        showOval
                          ? "bg-[#ecf1fb] text-[#1b43a8] border-[#9bb4e8]"
                          : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                      }`}
                    >
                      Oval {showOval ? "on" : "off"}
                    </button>

                    <button
                      type="button"
                      aria-pressed={enableBgLightener}
                      onClick={() => setEnableBgLightener(!enableBgLightener)}
                      className={`px-3.5 min-h-[44px] rounded-md text-sm font-medium border transition-colors ease-optical duration-150 ${
                        enableBgLightener
                          ? "bg-[#eaf6f1] text-[#0d5d43] border-[#b6dfce]"
                          : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                      }`}
                      title="Whiten off-white wall shadows gently"
                    >
                      Clean wall {enableBgLightener ? "on" : "off"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-md text-sm font-medium text-[#3d434e] hover:text-[#14171d] hover:bg-[#ede9df] transition-colors ease-optical duration-150"
                  >
                    <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>New photo</span>
                  </button>
                </div>

                <div className="bg-[#14171d] p-4 sm:p-5 rounded-lg flex flex-col items-center">
                  <div className="relative w-full max-w-[360px] aspect-square rounded overflow-hidden bg-white">
                    <canvas
                      ref={canvasRef}
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      aria-label="Interactive 600 by 600 photo crop canvas. Drag to reposition."
                      className="cursor-grab active:cursor-grabbing w-full h-full touch-none block"
                    />
                  </div>
                  <div className="mt-2.5 w-full max-w-[360px] flex items-center justify-between text-xs font-mono text-[#d4d8e0] tabular-nums">
                    <span>Drag image to pan</span>
                    <span>600×600 px export</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-[#f6f3ec] border border-[#dfdbd0] text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-medium text-[#14171d]">
                      <label htmlFor="home-zoom-slider">
                        Zoom <span className="font-mono tabular-nums text-[#3d434e]">{Math.round(zoom * 100)}%</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setZoom(1.0)}
                        className="text-[#1b43a8] font-medium hover:underline min-h-[32px] px-1"
                      >
                        Reset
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
                      className="w-full accent-[#1b43a8] h-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-medium text-[#14171d]">
                      <label htmlFor="home-tilt-slider">
                        Tilt <span className="font-mono tabular-nums text-[#3d434e]">{totalRotation.toFixed(1)}°</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setBaseRotation(0);
                          setTiltRotation(0);
                        }}
                        className="text-[#1b43a8] font-medium hover:underline min-h-[32px] px-1"
                      >
                        0°
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBaseRotation((r) => (r - 90) % 360)}
                        aria-label="Rotate 90 degrees left"
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border border-[#848a94] bg-white text-[#14171d] hover:bg-[#ede9df] transition-colors shrink-0"
                      >
                        <RotateCcw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                      <input
                        id="home-tilt-slider"
                        type="range"
                        min="-30"
                        max="30"
                        step="0.1"
                        value={Math.min(30, Math.max(-30, tiltRotation))}
                        onChange={(e) => setTiltRotation(parseFloat(e.target.value))}
                        className="w-full accent-[#1b43a8] h-2"
                      />
                      <button
                        type="button"
                        onClick={() => setBaseRotation((r) => (r + 90) % 360)}
                        aria-label="Rotate 90 degrees right"
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md border border-[#848a94] bg-white text-[#14171d] hover:bg-[#ede9df] transition-colors shrink-0"
                      >
                        <RotateCw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPhoto}
                    disabled={isExporting}
                    className="sm:flex-1 inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md bg-[#1b43a8] hover:bg-[#16368a] text-white font-medium text-sm transition-colors ease-optical duration-150 disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    <span>{isExporting ? "Exporting..." : "Download 600×600 JPEG"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPrintSheet}
                    disabled={isExporting}
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-md border border-[#848a94] bg-white text-[#14171d] hover:bg-[#ede9df] font-medium text-sm transition-colors ease-optical duration-150 disabled:opacity-60"
                  >
                    <Printer className="w-4 h-4 text-[#3d434e]" strokeWidth={1.5} aria-hidden="true" />
                    <span>4×6 print sheet</span>
                  </button>
                </div>

                {exportMessage && (
                  <div
                    role="status"
                    className="p-3 rounded-md bg-[#eaf6f1] text-[#0d5d43] text-xs font-medium border border-[#b6dfce]"
                  >
                    {exportMessage}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Compliance Diagnostic Ledger */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#dfdbd0] flex flex-col justify-between bg-[#fcfbf8]">
          <div>
            <div className="px-4 sm:px-6 h-12 bg-[#ede9df]/70 border-b border-[#dfdbd0] flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-[#14171d]">
                Compliance diagnostic
              </h2>
              <span
                className={`font-mono text-xs font-medium px-2 py-0.5 rounded border tabular-nums ${
                  !auditReport
                    ? "bg-white text-[#3d434e] border-[#dfdbd0]"
                    : isAuditing
                    ? "bg-[#ecf1fb] text-[#1b43a8] border-[#c4d4f4]"
                    : auditReport.overallStatus === "PASS"
                    ? "bg-[#eaf6f1] text-[#0d5d43] border-[#b6dfce]"
                    : auditReport.overallStatus === "WARNING"
                    ? "bg-[#fef5e6] text-[#8a4808] border-[#f0d5a2]"
                    : "bg-[#fceef1] text-[#931a35] border-[#edc2cc]"
                }`}
              >
                {!auditReport
                  ? "Ready"
                  : isAuditing
                  ? "Scanning..."
                  : auditReport.overallStatus === "PASS"
                  ? "Passed"
                  : auditReport.overallStatus === "WARNING"
                  ? "Warnings"
                  : "Issues found"}
              </span>
            </div>

            <div className="px-4 sm:px-6 py-3 border-b border-[#dfdbd0] text-xs text-[#5c626e] flex items-center justify-between gap-2">
              <span>
                {auditReport
                  ? "Live audit of calibrated 600×600 export"
                  : "7 key checks shown; full report covers 13 checks"}
              </span>
              <Link href="/checker" className="font-medium text-[#1b43a8] hover:underline shrink-0">
                13-point audit
              </Link>
            </div>

            <div className="divide-y divide-[#dfdbd0]">
              {diagnosticItems.map((item) => (
                <div
                  key={item.label}
                  className="px-4 sm:px-6 py-3.5 flex items-start justify-between gap-3 bg-white"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-medium text-[#14171d]">
                      {item.label}
                    </div>
                    <div className="text-xs text-[#5c626e]">
                      {item.rule}
                    </div>
                    {item.state.value && (
                      <div className="font-mono text-xs text-[#3d434e] pt-0.5 tabular-nums">
                        {item.state.value}
                      </div>
                    )}
                  </div>
                  {renderStatusStamp(item.state.status)}
                </div>
              ))}
            </div>
          </div>

          <div className="px-4 sm:px-6 py-4 border-t border-[#dfdbd0] bg-[#ede9df]/60 text-xs text-[#3d434e] leading-relaxed">
            Zero bytes leave your device. Facial landmarks, eyeglasses detection, cropping, and 240 KB JPEG compression execute strictly inside browser memory.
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
