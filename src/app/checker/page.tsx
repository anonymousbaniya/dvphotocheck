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
  ShieldCheck,
  Download,
  Scan,
} from "lucide-react";
import { convertToStandardImage, type NormalizedImageResult } from "@/lib/image/heic-converter";
import { runFullPhotoAudit } from "@/lib/validators";
import { stripImageMetadata } from "@/lib/image/metadata-stripper";
import type { FullAuditReport } from "@/lib/validators/types";
import { cn } from "@/lib/utils";

export default function CheckerPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | Blob | null>(null);
  const [imageResult, setImageResult] = useState<NormalizedImageResult | null>(null);
  const [auditReport, setAuditReport] = useState<FullAuditReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isStripping, setIsStripping] = useState(false);
  const [sanitizedBlob, setSanitizedBlob] = useState<Blob | null>(null);

  const [showRulers, setShowRulers] = useState(true);
  const [showHeadZone, setShowHeadZone] = useState(true);
  const [showAnomalies, setShowAnomalies] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<"all" | "file" | "biometric" | "background">("all");

  const processFile = useCallback(async (selectedFile: File | Blob) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAuditReport(null);
    setSanitizedBlob(null);

    try {
      const normalized = await convertToStandardImage(selectedFile);
      setFile(selectedFile);
      setImageResult(normalized);

      const report = await runFullPhotoAudit(normalized.blob, normalized.image);
      setAuditReport(report);
    } catch (err: unknown) {
      console.error("[Audit Error]", err);
      const msg = err instanceof Error ? err.message : "Failed to process image. Try a valid JPEG, PNG, WebP, or HEIC file.";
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
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  // Draw inspection canvas with optional measurement rulers and anomalies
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
          ctx.fillStyle = "rgba(225, 29, 72, 0.22)";
          ctx.fillRect(anomaly.x, anomaly.y, anomaly.width, anomaly.height);
          ctx.strokeStyle = "#E11D48";
          ctx.lineWidth = 2;
          ctx.strokeRect(anomaly.x, anomaly.y, anomaly.width, anomaly.height);

          ctx.fillStyle = "#9F1239";
          ctx.font = `bold ${Math.max(12, Math.floor(w * 0.02))}px monospace`;
          ctx.fillText(`Luma: ${anomaly.avgLuma}`, anomaly.x + 4, anomaly.y + 16);
        }
      }
    }

    if (showRulers && bio?.faceDetected) {
      const fontSize = Math.max(14, Math.floor(w * 0.024));
      ctx.font = `bold ${fontSize}px sans-serif`;

      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(0, bio.crownY);
      ctx.lineTo(w, bio.crownY);
      ctx.stroke();

      ctx.fillStyle = "#065F46";
      ctx.fillRect(10, Math.max(4, bio.crownY - fontSize - 8), Math.min(300, w * 0.45), fontSize + 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText("Crown (Top of Head)", 16, Math.max(fontSize + 2, bio.crownY - 6));

      ctx.beginPath();
      ctx.moveTo(0, bio.chinY);
      ctx.lineTo(w, bio.chinY);
      ctx.stroke();

      ctx.fillStyle = "#065F46";
      ctx.fillRect(10, bio.chinY + 4, Math.min(320, w * 0.48), fontSize + 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`Chin (${Math.round(bio.headHeightRatio * 100)}% Head)`, 16, bio.chinY + fontSize + 2);

      ctx.strokeStyle = "#0284C7";
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, bio.eyeY);
      ctx.lineTo(w, bio.eyeY);
      ctx.stroke();

      const eyeBoxW = Math.min(320, w * 0.48);
      ctx.fillStyle = "#0369A1";
      ctx.fillRect(w - eyeBoxW - 10, Math.max(4, bio.eyeY - fontSize - 8), eyeBoxW, fontSize + 8);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(`Eyes: ${Math.round(bio.eyeHeightRatio * 100)}% from bottom`, w - eyeBoxW - 4, Math.max(fontSize + 2, bio.eyeY - 6));

      ctx.setLineDash([]);
    }

    if (showHeadZone) {
      ctx.strokeStyle = "rgba(29, 78, 216, 0.7)";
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

  const handleLoadSample = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const res = await fetch("/images/reference/ref_compliant.jpg");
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#ddd8ce]">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#0f172a] tracking-tight">
            12-Point Photo Compliance Audit
          </h1>
          <p className="text-sm text-[#475569] max-w-2xl">
            Inspects JPEG signature bytes, file size, dimensions, 24-bit color depth, facial landmark ratios, head tilt, and background shadow uniformity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {imageResult && (
            <button
              type="button"
              onClick={resetChecker}
              className="px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md bg-white text-[#0f172a] border border-[#7c8594] hover:bg-[#f4f2ec] transition-colors inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Check Another</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSendToCropper}
            className="px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center gap-1.5"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Open Crop Studio</span>
          </button>
        </div>
      </div>

      {/* Empty Upload Zone */}
      {!imageResult && !isAnalyzing && (
        <div className="max-w-3xl mx-auto">
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border border-dashed border-[#7c8594] rounded-lg p-8 sm:p-14 text-center bg-white space-y-5"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInput}
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              className="sr-only"
            />

            <div className="w-14 h-14 rounded-md border border-[#ddd8ce] bg-[#f4f2ec] text-[#1d4ed8] flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#0f172a]">
                Drop a portrait photo to run all 12 checks
              </h2>
              <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                Supports JPEG, PNG, WebP, and Apple HEIC. Analysis executes in browser WebAssembly with zero uploads.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-6 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors"
              >
                Choose Photo from Device
              </button>

              <button
                type="button"
                onClick={handleLoadSample}
                className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#f4f2ec] text-[#0f172a] hover:bg-[#eae6dd] transition-colors border border-[#7c8594]"
              >
                Try with Sample Portrait
              </button>
            </div>

            <div className="pt-5 border-t border-[#ddd8ce] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                <span>Zero Uploads</span>
              </span>
              <span>478-Point Landmark Scan</span>
              <span>EXIF Metadata Inspection</span>
            </div>
          </div>

          {analysisError && (
            <div role="alert" className="mt-4 p-4 rounded-md bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-xs sm:text-sm flex items-center gap-2.5">
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{analysisError}</span>
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {isAnalyzing && (
        <div role="status" className="my-10 p-10 rounded-lg bg-white border border-[#ddd8ce] text-center space-y-3 max-w-md mx-auto">
          <div className="w-10 h-10 border-4 border-[#1d4ed8] border-t-transparent rounded-full animate-spin mx-auto" />
          <h2 className="text-base font-bold text-[#0f172a]">
            Inspecting 478 Facial Landmarks...
          </h2>
          <p className="text-xs text-[#475569] font-mono">
            Running local MediaPipe WASM audit inside your browser.
          </p>
        </div>
      )}

      {/* Split Results */}
      {imageResult && auditReport && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Inspection Canvas (Cols 1-5) */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
            <div className="border border-[#ddd8ce] rounded-lg bg-white overflow-hidden">
              <div className="px-4 py-3 bg-[#f4f2ec] border-b border-[#ddd8ce] flex items-center justify-between text-xs">
                <span className="font-bold text-[#0f172a] inline-flex items-center gap-1.5">
                  <Scan className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
                  <span>Inspection Canvas</span>
                </span>
                <span className="font-mono text-xs text-[#334155] font-semibold">
                  {imageResult.width} × {imageResult.height} px
                </span>
              </div>

              <div className="p-4 bg-[#0f172a]">
                <div className="relative aspect-square w-full rounded-sm overflow-hidden bg-black flex items-center justify-center border border-[#334155]">
                  <canvas ref={canvasRef} className="max-h-full max-w-full object-contain" />
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  Visual Overlays
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    aria-pressed={showRulers}
                    onClick={() => setShowRulers(!showRulers)}
                    className={cn(
                      "px-2.5 min-h-[40px] rounded-md border text-xs font-semibold transition-colors",
                      showRulers
                        ? "bg-[#eff6ff] border-[#93c5fd] text-[#1d4ed8]"
                        : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
                    )}
                  >
                    Biometric Rulers
                  </button>

                  <button
                    type="button"
                    aria-pressed={showHeadZone}
                    onClick={() => setShowHeadZone(!showHeadZone)}
                    className={cn(
                      "px-2.5 min-h-[40px] rounded-md border text-xs font-semibold transition-colors",
                      showHeadZone
                        ? "bg-[#eff6ff] border-[#93c5fd] text-[#1d4ed8]"
                        : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
                    )}
                  >
                    Head Oval
                  </button>

                  <button
                    type="button"
                    aria-pressed={showAnomalies}
                    onClick={() => setShowAnomalies(!showAnomalies)}
                    className={cn(
                      "px-2.5 min-h-[40px] rounded-md border text-xs font-semibold transition-colors",
                      showAnomalies
                        ? "bg-[#fff1f2] border-[#fda4af] text-[#9f1239]"
                        : "bg-white border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
                    )}
                  >
                    Flag Shadows
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-[#ddd8ce]">
                  <div className="p-2.5 rounded-sm bg-[#f4f2ec] border border-[#ddd8ce]">
                    <span className="text-[#475569] block text-[10px]">FILE SIZE</span>
                    <span className="font-bold text-[#0f172a]">
                      {Math.round((file?.size || 0) / 1024)} KB
                    </span>
                  </div>
                  <div className="p-2.5 rounded-sm bg-[#f4f2ec] border border-[#ddd8ce]">
                    <span className="text-[#475569] block text-[10px]">FORMAT</span>
                    <span className="font-bold text-[#0f172a]">
                      {auditReport.technical.isJpeg ? "JPEG (Valid)" : "Non-JPEG"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* High-Contrast Callout to Fix in Crop Studio */}
            <div className="p-5 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] space-y-3">
              <h2 className="text-sm font-bold text-[#0f172a]">
                Need to resize, crop, or level tilt?
              </h2>
              <p className="text-xs text-[#334155] leading-relaxed">
                Send this photo directly into Crop Studio to align head height to 59.5%, level eye tilt, and export a 600×600 JPEG under 240 KB.
              </p>
              <button
                type="button"
                onClick={handleSendToCropper}
                className="w-full px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors"
              >
                Open Photo in Crop Studio
              </button>
            </div>
          </div>

          {/* Right Panel: 12-Point Scorecard (Cols 6-12) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Master Verdict Banner */}
            <div
              className={cn(
                "p-5 rounded-lg border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
                auditReport.overallStatus === "PASS"
                  ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]"
                  : auditReport.overallStatus === "WARNING"
                  ? "bg-[#fffbeb] border-[#fde68a] text-[#92400e]"
                  : "bg-[#fff1f2] border-[#fecdd3] text-[#9f1239]"
              )}
            >
              <div className="flex items-start gap-3">
                {auditReport.overallStatus === "PASS" ? (
                  <CheckCircle2 className="w-7 h-7 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                ) : auditReport.overallStatus === "WARNING" ? (
                  <AlertTriangle className="w-7 h-7 text-[#d97706] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-7 h-7 text-[#e11d48] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight">
                    {auditReport.overallStatus === "PASS"
                      ? "All 12 Requirements Passed"
                      : auditReport.overallStatus === "WARNING"
                      ? "Passed with Warnings"
                      : "Disqualification Risks Detected"}
                  </h2>
                  <p className="text-xs sm:text-sm mt-1 leading-relaxed">
                    {auditReport.overallStatus === "PASS"
                      ? "This photograph satisfies technical file container limits and biometric head/eye geometry."
                      : auditReport.overallStatus === "WARNING"
                      ? "Core requirements passed, but check the flagged warnings (metadata, background brightness, or minor tilt)."
                      : "One or more critical specifications failed. Adjust in Crop Studio or retake the portrait before submitting."}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1 text-xs font-mono font-bold shrink-0">
                <span>{auditReport.passCount} PASS</span>
                <span>{auditReport.warningCount} WARN</span>
                <span>{auditReport.failCount} FAIL</span>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter compliance checks"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] text-xs"
            >
              {[
                { key: "all", label: "All 12 Checks" },
                { key: "file", label: "File Specs (6)" },
                { key: "biometric", label: "Biometrics (4)" },
                { key: "background", label: "Lighting (2)" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === tab.key}
                  onClick={() => setSelectedCategory(tab.key as "all" | "file" | "biometric" | "background")}
                  className={cn(
                    "min-h-[40px] px-3 rounded-sm font-semibold transition-colors",
                    selectedCategory === tab.key
                      ? "bg-white text-[#1d4ed8] border border-[#ddd8ce]"
                      : "text-[#334155] hover:text-[#0f172a]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Metadata Sanitize Action Strip */}
            {auditReport.technical.hasExifMetadata && (
              <div className="p-4 rounded-md bg-[#fffbeb] border border-[#fde68a] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#92400e]">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    EXIF metadata detected ({auditReport.technical.metadataTags.join(", ")}). Strip camera/editing tags to produce a clean baseline JPEG.
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleStripMetadata}
                    disabled={isStripping || sanitizedBlob !== null}
                    className="px-3.5 min-h-[40px] rounded-md bg-[#92400e] hover:bg-[#78350f] text-white font-semibold text-xs transition-colors disabled:opacity-50"
                  >
                    {isStripping ? "Stripping..." : sanitizedBlob ? "Metadata Stripped" : "Strip Metadata"}
                  </button>
                  {sanitizedBlob && (
                    <button
                      type="button"
                      onClick={handleDownloadSanitized}
                      className="px-3.5 min-h-[40px] rounded-md bg-white border border-[#7c8594] text-[#0f172a] font-semibold text-xs inline-flex items-center gap-1.5 hover:bg-[#f4f2ec]"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download Clean JPEG</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Empty State when filtered */}
            {filteredChecks.length === 0 ? (
              <div className="p-8 text-center rounded-lg border border-[#ddd8ce] bg-white text-sm text-[#475569]">
                No checks in this category for the current image.
              </div>
            ) : (
              <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white overflow-hidden">
                {filteredChecks.map((check) => (
                  <div key={check.id} className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#f4f2ec] text-[#334155] border border-[#ddd8ce] shrink-0">
                          {check.id}
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-[#0f172a]">{check.name}</h3>
                          <p className="text-xs text-[#475569] mt-0.5">
                            Standard: {check.requirement}
                          </p>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-sm border shrink-0",
                          check.status === "PASS"
                            ? "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]"
                            : check.status === "WARNING"
                            ? "bg-[#fffbeb] text-[#92400e] border-[#fde68a]"
                            : "bg-[#fff1f2] text-[#9f1239] border-[#fecdd3]"
                        )}
                      >
                        {check.status}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[#f4f2ec] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#0f172a]">
                        Measured: <span className="text-[#1d4ed8]">{check.value}</span>
                      </span>
                      <span className="text-[#334155]">{check.details}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetChecker}
                className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-white text-[#0f172a] border border-[#7c8594] hover:bg-[#f4f2ec] transition-colors"
              >
                Check Another Photo
              </button>

              <button
                type="button"
                onClick={handleSendToCropper}
                className="px-6 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] transition-colors"
              >
                Adjust Framing in Crop Studio
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
