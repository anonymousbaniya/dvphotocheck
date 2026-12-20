"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Camera,
  RefreshCw,
  Download,
  Scan,
} from "lucide-react";
import { convertToStandardImage, type NormalizedImageResult } from "@/lib/image/heic-converter";
import { runFullPhotoAudit } from "@/lib/validators";
import { stripImageMetadata } from "@/lib/image/metadata-stripper";
import type { FullAuditReport } from "@/lib/validators/types";
import { cn } from "@/lib/utils";

const AUDIT_PREVIEW_CHECKS = [
  { id: "CHK-01", name: "File format signature", rule: "Baseline JPEG (FF D8 FF)" },
  { id: "CHK-02", name: "File size", rule: "15 KB to 240 KB (≤ 245,760 B)" },
  { id: "CHK-03", name: "Image dimensions", rule: "600×600 to 1200×1200 px" },
  { id: "CHK-04", name: "Aspect ratio", rule: "Exact 1:1 square" },
  { id: "CHK-05", name: "Color space & depth", rule: "24-bit sRGB color" },
  { id: "CHK-06", name: "Head height ratio", rule: "50% to 69% of height" },
  { id: "CHK-07", name: "Eye distance from bottom", rule: "56% to 69% from bottom" },
  { id: "CHK-08", name: "Horizontal centering", rule: "Nose within 45% to 55%" },
  { id: "CHK-09", name: "Head tilt & pose", rule: "Roll, pitch, yaw ≤ ±8°" },
  { id: "CHK-10", name: "Background plainness", rule: "White/off-white, Luma ≥ 240" },
  { id: "CHK-11", name: "Facial lighting symmetry", rule: "Cheek difference ≤ 25%" },
  { id: "CHK-12", name: "Recency & metadata", rule: "Under 6 months, clean EXIF" },
  { id: "CHK-13", name: "Eyeglasses check", rule: "No frames, rims, tint, or glare" },
];

const SAMPLE_PHOTOS = [
  { label: "Glasses sample", path: "/images/reference/ref_eyeglasses.jpg" },
  { label: "Tilted sample", path: "/images/reference/ref_tilted_head.jpg" },
  { label: "Compliant sample", path: "/images/reference/ref_compliant.jpg" },
];

export function CheckerClient() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | Blob | null>(null);
  const [imageResult, setImageResult] = useState<NormalizedImageResult | null>(null);
  const [auditReport, setAuditReport] = useState<FullAuditReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stageMessage, setStageMessage] = useState("Reading photo...");
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isStripping, setIsStripping] = useState(false);
  const [sanitizedBlob, setSanitizedBlob] = useState<Blob | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const [showRulers, setShowRulers] = useState(true);
  const [showHeadZone, setShowHeadZone] = useState(true);
  const [showAnomalies, setShowAnomalies] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<"all" | "file" | "biometric" | "background">("all");

  const processFile = useCallback(async (selectedFile: File | Blob) => {
    setIsAnalyzing(true);
    setStageMessage("Reading photo into browser memory...");
    setAnalysisError(null);
    setAuditReport(null);
    setSanitizedBlob(null);

    try {
      const normalized = await convertToStandardImage(selectedFile);
      setFile(selectedFile);
      setImageResult(normalized);
      setStageMessage("Checking file headers, 478 landmarks, and eyeglasses...");

      const report = await runFullPhotoAudit(normalized.blob, normalized.image);
      setAuditReport(report);
    } catch (err: unknown) {
      console.error("[Audit Error]", err);
      const msg = err instanceof Error ? err.message : "Failed to process image. Choose a valid JPEG, PNG, WebP, or HEIC file.";
      setAnalysisError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const transferredData = sessionStorage.getItem("dv_photo_transfer");
      if (transferredData) {
        sessionStorage.removeItem("dv_photo_transfer");
        fetch(transferredData)
          .then((res) => res.blob())
          .then((blob) => processFile(blob))
          .catch((e) => console.warn("Failed to load transferred photo:", e));
      }
    }
  }, [processFile]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  useEffect(() => {
    if (!canvasRef.current || !imageResult?.image) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imageResult.image;
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;

    canvas.width = w;
    canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const bio = auditReport?.biometric;

    if (showAnomalies && bio?.backgroundAnomalies) {
      for (const anomaly of bio.backgroundAnomalies) {
        if (anomaly.isIssue) {
          ctx.fillStyle = "rgba(147, 26, 53, 0.20)";
          ctx.fillRect(anomaly.x, anomaly.y, anomaly.width, anomaly.height);
          ctx.strokeStyle = "#931a35";
          ctx.lineWidth = 2;
          ctx.strokeRect(anomaly.x, anomaly.y, anomaly.width, anomaly.height);

          ctx.fillStyle = "#931a35";
          ctx.font = `600 ${Math.max(12, Math.floor(w * 0.02))}px monospace`;
          ctx.fillText(`Luma ${anomaly.avgLuma}`, anomaly.x + 4, anomaly.y + 16);
        }
      }
    }

    if (showRulers && bio?.faceDetected) {
      const fontSize = Math.max(14, Math.floor(w * 0.024));
      ctx.font = `500 ${fontSize}px system-ui, sans-serif`;

      ctx.strokeStyle = "#0d5d43";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, bio.crownY);
      ctx.lineTo(w, bio.crownY);
      ctx.stroke();

      ctx.fillStyle = "#0d5d43";
      ctx.fillRect(10, Math.max(4, bio.crownY - fontSize - 8), Math.min(260, w * 0.42), fontSize + 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText("Crown (top of head)", 16, Math.max(fontSize + 2, bio.crownY - 6));

      ctx.beginPath();
      ctx.moveTo(0, bio.chinY);
      ctx.lineTo(w, bio.chinY);
      ctx.stroke();

      ctx.fillStyle = "#0d5d43";
      ctx.fillRect(10, bio.chinY + 4, Math.min(260, w * 0.44), fontSize + 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`Chin (${Math.round(bio.headHeightRatio * 100)}% head)`, 16, bio.chinY + fontSize + 2);

      ctx.strokeStyle = "#1b43a8";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, bio.eyeY);
      ctx.lineTo(w, bio.eyeY);
      ctx.stroke();

      const eyeBoxW = Math.min(280, w * 0.46);
      ctx.fillStyle = "#1b43a8";
      ctx.fillRect(w - eyeBoxW - 10, Math.max(4, bio.eyeY - fontSize - 8), eyeBoxW, fontSize + 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`Eyes ${Math.round(bio.eyeHeightRatio * 100)}% from bottom`, w - eyeBoxW - 4, Math.max(fontSize + 2, bio.eyeY - 6));

      ctx.setLineDash([]);
    }

    if (showHeadZone) {
      ctx.strokeStyle = "rgba(27, 67, 168, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.44, w * 0.23, h * 0.30, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [imageResult, auditReport, showRulers, showHeadZone, showAnomalies]);

  const handleStripMetadata = async () => {
    if (!imageResult?.image) return;
    setIsStripping(true);
    try {
      const sanitized = await stripImageMetadata(imageResult.image);
      setSanitizedBlob(sanitized);
      setFile(sanitized);
      const newReport = await runFullPhotoAudit(sanitized, imageResult.image);
      setAuditReport(newReport);
    } catch (e) {
      console.error("[Strip Error]", e);
      setAnalysisError("Failed to strip EXIF metadata.");
    } finally {
      setIsStripping(false);
    }
  };

  const handleDownloadSanitized = () => {
    if (!sanitizedBlob) return;
    const url = URL.createObjectURL(sanitizedBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dv_photo_sanitized.jpg";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSendToCropper = () => {
    if (!imageResult?.image) {
      router.push("/crop");
      return;
    }
    try {
      const img = imageResult.image;
      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;
      const maxEdge = 1400;
      const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(srcW * scale);
      canvas.height = Math.round(srcH * scale);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        sessionStorage.setItem("dv_photo_transfer", dataUrl);
      }
    } catch {
      // ignore sessionStorage quota failure
    }
    router.push("/crop");
  };

  const handleLoadSample = async (path: string) => {
    setIsAnalyzing(true);
    setStageMessage("Loading specimen portrait...");
    setAnalysisError(null);
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error("Sample image unavailable");
      const blob = await res.blob();
      await processFile(blob);
    } catch {
      setAnalysisError("Could not load sample portrait. Choose an image from your device instead.");
      setIsAnalyzing(false);
    }
  };

  const resetChecker = () => {
    setImageResult(null);
    setAuditReport(null);
    setFile(null);
    setSanitizedBlob(null);
    setAnalysisError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const filteredChecks =
    auditReport?.allChecks.filter((c) => {
      if (selectedCategory === "all") return true;
      return c.category === selectedCategory;
    }) || [];

  const eyeglassesAlert =
    auditReport?.biometric?.eyeglassesDetected
      ? {
          isFail: auditReport.biometric.eyeglassesStatus === "FAIL",
          message: auditReport.biometric.eyeglassesMessage || "Eyeglasses detected. Remove all glasses before submitting.",
        }
      : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#dfdbd0]">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#14171d] tracking-[-0.02em] leading-[1.05]">
            13-point DV photo check audit
          </h1>
          <p className="text-sm sm:text-base text-[#3d434e] leading-relaxed">
            Inspects JPEG signature bytes, 240 KB file limit, 600×600 dimensions, 24-bit color depth, facial landmark ratios, head tilt, wall shadows, EXIF metadata, and eyeglasses directly inside browser memory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {imageResult && (
            <button
              type="button"
              onClick={resetChecker}
              className="px-4 min-h-[44px] text-sm font-medium rounded-md bg-white text-[#14171d] border border-[#848a94] hover:bg-[#ede9df] transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Check another</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSendToCropper}
            className="px-4 min-h-[44px] text-sm font-medium rounded-md bg-[#14171d] hover:bg-[#1b43a8] text-[#f6f3ec] transition-colors inline-flex items-center gap-1.5"
          >
            <Camera className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Open crop studio</span>
          </button>
        </div>
      </div>

      {/* Balanced 2-Column Empty State */}
      {!imageResult && !isAnalyzing && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            className={cn(
              "lg:col-span-6 border rounded-xl p-8 sm:p-10 bg-white flex flex-col justify-between gap-6 transition-colors",
              isDragActive ? "border-[#1b43a8]" : "border-[#dfdbd0]"
            )}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInput}
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              className="sr-only"
            />

            <div className="relative rounded-lg border border-dashed border-[#848a94] bg-[#f6f3ec]/70 p-8 sm:p-10 text-center flex flex-col items-center justify-center flex-1 gap-4">
              <span aria-hidden="true" className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-[#14171d]/40" />
              <span aria-hidden="true" className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-[#14171d]/40" />
              <span aria-hidden="true" className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-[#14171d]/40" />
              <span aria-hidden="true" className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-[#14171d]/40" />

              <div className="w-12 h-12 rounded-md border border-[#dfdbd0] bg-white text-[#1b43a8] flex items-center justify-center">
                <Upload className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-xl font-semibold text-[#14171d]">
                  Drop a portrait to run all 13 checks
                </h2>
                <p className="text-xs sm:text-sm text-[#5c626e] max-w-sm leading-relaxed">
                  Supports JPEG, PNG, WebP, and Apple HEIC. Analysis executes in browser WebAssembly with zero uploads.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 min-h-[44px] rounded-md text-sm font-medium bg-[#1b43a8] text-white hover:bg-[#16368a] transition-colors"
              >
                Choose photo from device
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs text-[#5c626e]">Or test immediately with a reference specimen:</p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PHOTOS.map((sample) => (
                  <button
                    key={sample.path}
                    type="button"
                    onClick={() => handleLoadSample(sample.path)}
                    className="px-3 min-h-[36px] rounded-md text-xs font-medium bg-[#f6f3ec] text-[#14171d] hover:bg-[#ede9df] border border-[#dfdbd0] hover:border-[#848a94] transition-colors"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>

            {analysisError && (
              <div role="alert" className="p-4 rounded-md bg-[#fceef1] border border-[#edc2cc] text-[#931a35] text-xs sm:text-sm flex items-center gap-2.5">
                <XCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{analysisError}</span>
              </div>
            )}
          </div>

          {/* Right: 13-Check Preview Ledger */}
          <div className="lg:col-span-6 border border-[#dfdbd0] rounded-xl bg-white overflow-hidden flex flex-col">
            <div className="px-5 h-12 bg-[#ede9df]/70 border-b border-[#dfdbd0] flex items-center justify-between text-sm">
              <span className="font-medium text-[#14171d]">Checks included in every audit</span>
              <span className="font-mono text-xs text-[#5c626e] tabular-nums">13 checks</span>
            </div>
            <ul className="divide-y divide-[#dfdbd0] flex-1">
              {AUDIT_PREVIEW_CHECKS.map((item) => (
                <li key={item.id} className="px-5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-[#5c626e] shrink-0 tabular-nums w-14">
                      {item.id}
                    </span>
                    <span className="font-medium text-[#14171d] truncate">{item.name}</span>
                  </div>
                  <span className="text-xs text-[#5c626e] text-right shrink-0 hidden sm:inline">
                    {item.rule}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isAnalyzing && (
        <div role="status" className="my-10 p-10 rounded-xl bg-white border border-[#dfdbd0] text-center space-y-3 max-w-md mx-auto">
          <div className="w-9 h-9 border-2 border-[#1b43a8] border-t-transparent rounded-full animate-spin mx-auto" />
          <h2 className="text-base font-semibold text-[#14171d]">
            Running 13-point compliance audit
          </h2>
          <p className="text-xs text-[#5c626e] font-mono">
            {stageMessage}
          </p>
        </div>
      )}

      {/* Split Results */}
      {imageResult && auditReport && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Inspection Canvas */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
            <div className="border border-[#dfdbd0] rounded-xl bg-white overflow-hidden">
              <div className="px-4 h-12 bg-[#ede9df]/70 border-b border-[#dfdbd0] flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-[#14171d] inline-flex items-center gap-2">
                  <Scan className="w-4 h-4 text-[#1b43a8]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Inspection canvas</span>
                </span>
                <span className="font-mono text-xs text-[#3d434e] tabular-nums">
                  {imageResult.width}×{imageResult.height} px
                </span>
              </div>

              <div className="p-4 bg-[#14171d]">
                <div className="relative aspect-square w-full rounded overflow-hidden bg-white flex items-center justify-center">
                  <canvas ref={canvasRef} className="max-h-full max-w-full object-contain" />
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs font-medium text-[#5c626e]">
                  Visual overlays
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    aria-pressed={showRulers}
                    onClick={() => setShowRulers(!showRulers)}
                    className={cn(
                      "px-2.5 min-h-[40px] rounded-md border text-xs font-medium transition-colors",
                      showRulers
                        ? "bg-[#ecf1fb] border-[#9bb4e8] text-[#1b43a8]"
                        : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                    )}
                  >
                    Biometric rulers
                  </button>

                  <button
                    type="button"
                    aria-pressed={showHeadZone}
                    onClick={() => setShowHeadZone(!showHeadZone)}
                    className={cn(
                      "px-2.5 min-h-[40px] rounded-md border text-xs font-medium transition-colors",
                      showHeadZone
                        ? "bg-[#ecf1fb] border-[#9bb4e8] text-[#1b43a8]"
                        : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                    )}
                  >
                    Head oval
                  </button>

                  <button
                    type="button"
                    aria-pressed={showAnomalies}
                    onClick={() => setShowAnomalies(!showAnomalies)}
                    className={cn(
                      "px-2.5 min-h-[40px] rounded-md border text-xs font-medium transition-colors",
                      showAnomalies
                        ? "bg-[#fceef1] border-[#edc2cc] text-[#931a35]"
                        : "bg-white border-[#848a94] text-[#3d434e] hover:bg-[#ede9df]"
                    )}
                  >
                    Flag shadows
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#dfdbd0]">
                  <div className="p-2.5 rounded-md bg-[#f6f3ec] border border-[#dfdbd0]">
                    <span className="text-[#5c626e] block text-xs">File size</span>
                    <span className="font-mono font-medium text-[#14171d] tabular-nums">
                      {Math.round((file?.size || 0) / 1024)} KB
                    </span>
                  </div>
                  <div className="p-2.5 rounded-md bg-[#f6f3ec] border border-[#dfdbd0]">
                    <span className="text-[#5c626e] block text-xs">Format</span>
                    <span className="font-mono font-medium text-[#14171d]">
                      {auditReport.technical.isJpeg ? "JPEG (valid)" : "Non-JPEG"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#ede9df]/70 border border-[#dfdbd0] space-y-3">
              <h2 className="text-sm font-semibold text-[#14171d]">
                Need to resize, crop, or level tilt?
              </h2>
              <p className="text-xs text-[#3d434e] leading-relaxed">
                Send this portrait into Crop Studio to align head height to 59.5%, level eye tilt, and export a 600×600 JPEG strictly below 240 KB.
              </p>
              <button
                type="button"
                onClick={handleSendToCropper}
                className="w-full px-4 min-h-[44px] rounded-md text-sm font-medium bg-[#1b43a8] hover:bg-[#16368a] text-white transition-colors"
              >
                Open photo in crop studio
              </button>
            </div>
          </div>

          {/* Right: 13-Point Scorecard */}
          <div className="lg:col-span-7 space-y-5">
            {eyeglassesAlert && (
              <div
                role="alert"
                className={cn(
                  "p-4 rounded-xl border flex items-start gap-3 text-sm",
                  eyeglassesAlert.isFail
                    ? "bg-[#fceef1] border-[#edc2cc] text-[#931a35]"
                    : "bg-[#fef5e6] border-[#f0d5a2] text-[#8a4808]"
                )}
              >
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {eyeglassesAlert.isFail ? "Eyeglasses detected" : "Possible eyeglasses or glare detected"}
                  </p>
                  <p className="text-xs leading-relaxed">
                    {eyeglassesAlert.message}
                  </p>
                </div>
              </div>
            )}

            {/* Master Verdict */}
            <div
              className={cn(
                "p-5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
                auditReport.overallStatus === "PASS"
                  ? "bg-[#eaf6f1] border-[#b6dfce] text-[#0d5d43]"
                  : auditReport.overallStatus === "WARNING"
                  ? "bg-[#fef5e6] border-[#f0d5a2] text-[#8a4808]"
                  : "bg-[#fceef1] border-[#edc2cc] text-[#931a35]"
              )}
            >
              <div className="flex items-start gap-3">
                {auditReport.overallStatus === "PASS" ? (
                  <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                ) : auditReport.overallStatus === "WARNING" ? (
                  <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <XCircle className="w-6 h-6 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                )}
                <div>
                  <h2 className="text-base sm:text-lg font-semibold tracking-tight">
                    {auditReport.overallStatus === "PASS"
                      ? "All 13 requirements passed"
                      : auditReport.overallStatus === "WARNING"
                      ? "Passed with warnings"
                      : "Disqualification risks detected"}
                  </h2>
                  <p className="text-xs sm:text-sm mt-1 leading-relaxed">
                    {auditReport.overallStatus === "PASS"
                      ? "This photograph satisfies technical file limits, biometric ratios, lighting balance, and eyeglasses screening."
                      : auditReport.overallStatus === "WARNING"
                      ? "Core requirements passed, but inspect the flagged warnings before submitting."
                      : "One or more critical requirements failed. Review the items below and retake or crop before submitting."}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1 text-xs font-mono font-medium shrink-0 tabular-nums">
                <span>{auditReport.passCount} pass</span>
                <span>{auditReport.warningCount} warn</span>
                <span>{auditReport.failCount} fail</span>
              </div>
            </div>

            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter compliance checks"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#ede9df] border border-[#dfdbd0] text-xs"
            >
              {[
                { key: "all", label: "All 13 checks" },
                { key: "file", label: "File specs (6)" },
                { key: "biometric", label: "Biometrics (5)" },
                { key: "background", label: "Lighting (2)" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === tab.key}
                  onClick={() => setSelectedCategory(tab.key as "all" | "file" | "biometric" | "background")}
                  className={cn(
                    "min-h-[40px] px-3 rounded-md font-medium transition-colors",
                    selectedCategory === tab.key
                      ? "bg-white text-[#14171d] border border-[#dfdbd0]"
                      : "text-[#3d434e] hover:text-[#14171d]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {auditReport.technical.hasExifMetadata && (
              <div className="p-4 rounded-lg bg-[#fef5e6] border border-[#f0d5a2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#8a4808]">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    EXIF metadata detected ({auditReport.technical.metadataTags.join(", ")}). Strip camera or editing tags to export a clean baseline JPEG.
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleStripMetadata}
                    disabled={isStripping || sanitizedBlob !== null}
                    className="px-3.5 min-h-[40px] rounded-md bg-[#8a4808] hover:bg-[#703906] text-white font-medium text-xs transition-colors disabled:opacity-50"
                  >
                    {isStripping ? "Stripping..." : sanitizedBlob ? "Metadata stripped" : "Strip metadata"}
                  </button>
                  {sanitizedBlob && (
                    <button
                      type="button"
                      onClick={handleDownloadSanitized}
                      className="px-3.5 min-h-[40px] rounded-md bg-white border border-[#848a94] text-[#14171d] font-medium text-xs inline-flex items-center gap-1.5 hover:bg-[#ede9df]"
                    >
                      <Download className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>Download clean JPEG</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {filteredChecks.length === 0 ? (
              <div className="p-8 text-center rounded-xl border border-[#dfdbd0] bg-white text-sm text-[#5c626e]">
                No checks in this category for the current image.
              </div>
            ) : (
              <div className="divide-y divide-[#dfdbd0] border border-[#dfdbd0] rounded-xl bg-white overflow-hidden">
                {filteredChecks.map((check) => (
                  <div key={check.id} className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#f6f3ec] text-[#3d434e] border border-[#dfdbd0] shrink-0 tabular-nums">
                          {check.id}
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-[#14171d]">{check.name}</h3>
                          <p className="text-xs text-[#5c626e] mt-0.5">
                            Standard: {check.requirement}
                          </p>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "font-mono text-xs font-medium px-2 py-0.5 rounded border shrink-0",
                          check.status === "PASS"
                            ? "bg-[#eaf6f1] text-[#0d5d43] border-[#b6dfce]"
                            : check.status === "WARNING"
                            ? "bg-[#fef5e6] text-[#8a4808] border-[#f0d5a2]"
                            : "bg-[#fceef1] text-[#931a35] border-[#edc2cc]"
                        )}
                      >
                        {check.status === "PASS" ? "Pass" : check.status === "WARNING" ? "Warn" : "Fail"}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#f6f3ec] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-[#1b43a8] tabular-nums shrink-0">
                        {check.value}
                      </span>
                      <span className="text-[#3d434e] sm:text-right">{check.details}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetChecker}
                className="px-5 min-h-[44px] rounded-md text-sm font-medium bg-white text-[#14171d] border border-[#848a94] hover:bg-[#ede9df] transition-colors"
              >
                Check another photo
              </button>

              <button
                type="button"
                onClick={handleSendToCropper}
                className="px-6 min-h-[44px] rounded-md text-sm font-medium text-white bg-[#1b43a8] hover:bg-[#16368a] transition-colors"
              >
                Adjust framing in crop studio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
