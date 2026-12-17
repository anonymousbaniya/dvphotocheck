"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { Camera, X, RefreshCw, AlertTriangle } from "lucide-react";

interface CameraCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (blob: Blob) => void;
}

export function CameraCapture({ isOpen, onClose, onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFrontCamera, setIsFrontCamera] = useState(true);

  const stopStream = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdown(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasPermission(false);
      setErrorMessage("Camera capture is not supported in this browser.");
      return;
    }

    try {
      setIsInitializing(true);
      setErrorMessage(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: isFrontCamera ? "user" : "environment",
          width: { ideal: 1920 },
          height: { ideal: 1920 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setHasPermission(true);
    } catch (err: unknown) {
      console.error("[Webcam Error]", err);
      setHasPermission(false);
      setErrorMessage("Camera access denied or unavailable. Allow camera permission in browser settings and retry.");
    } finally {
      setIsInitializing(false);
    }
  }, [isFrontCamera]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopStream();
    }

    return () => {
      stopStream();
    };
  }, [isOpen, startCamera, stopStream]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const takeSnapshot = useCallback(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) return;

    const size = Math.min(video.videoWidth, video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;

    if (isFrontCamera) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          onCapture(blob);
          onClose();
        }
      },
      "image/jpeg",
      0.98
    );
  }, [isFrontCamera, onCapture, onClose]);

  const handleStartCountdown = () => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }
    setCountdown(3);
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
          }
          takeSnapshot();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/85"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl rounded-lg bg-[#0f172a] border border-[#334155] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-[#1e293b] text-white">
          <div className="flex items-center gap-2.5">
            <Camera className="w-4 h-4 text-[#60a5fa]" aria-hidden="true" />
            <h2 id="camera-modal-title" className="text-sm font-bold tracking-tight">
              Guided Portrait Camera
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 rounded-md text-[#cbd5e1] hover:text-white hover:bg-[#1e293b] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-square w-full bg-black overflow-hidden flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${isFrontCamera ? "-scale-x-100" : ""}`}
          />

          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 600" aria-hidden="true">
            <rect x="0" y="30" width="600" height="90" fill="#10B981" fillOpacity="0.08" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="16" y="52" fill="#34D399" fontSize="15" fontWeight="bold" fontFamily="monospace">CROWN ZONE (50% - 69%)</text>

            <rect x="0" y="186" width="600" height="78" fill="#06B6D4" fillOpacity="0.12" stroke="#06B6D4" strokeWidth="1.5" />
            <text x="16" y="206" fill="#22D3EE" fontSize="15" fontWeight="bold" fontFamily="monospace">EYE LEVEL BAND (56% - 69%)</text>
            <line x1="0" y1="225" x2="600" y2="225" stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 4" />

            <line x1="0" y1="387" x2="600" y2="387" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="16" y="410" fill="#34D399" fontSize="15" fontWeight="bold" fontFamily="monospace">CHIN LINE</text>

            <line x1="300" y1="0" x2="300" y2="600" stroke="#94A3B8" strokeWidth="1" strokeDasharray="6 6" opacity="0.65" />
            <ellipse cx="300" cy="225" rx="130" ry="175" fill="none" stroke="#60A5FA" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.85" />
          </svg>

          {isInitializing && !errorMessage && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0f172a]/90 text-white text-sm font-medium">
              Starting camera feed...
            </div>
          )}

          {countdown !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="text-7xl font-mono font-bold text-white tabular-nums">
                {countdown}
              </span>
            </div>
          )}

          {errorMessage && (
            <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0f172a] text-white">
              <AlertTriangle className="w-10 h-10 text-[#fbbf24] mb-3" aria-hidden="true" />
              <p className="text-sm font-medium max-w-sm leading-relaxed">{errorMessage}</p>
              <button
                type="button"
                onClick={startCamera}
                className="mt-4 px-5 min-h-[44px] rounded-md text-xs font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors"
              >
                Retry Camera Access
              </button>
            </div>
          )}
        </div>

        <div className="px-5 py-2.5 bg-[#0b1120] border-t border-[#1e293b] text-xs text-[#cbd5e1] flex flex-wrap items-center justify-between gap-2">
          <span>Stand 3 to 4 feet before a plain white wall with even front lighting.</span>
          <button
            type="button"
            onClick={() => setIsFrontCamera(!isFrontCamera)}
            className="text-[#93c5fd] hover:text-white inline-flex items-center gap-1.5 font-semibold min-h-[36px]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Flip Camera</span>
          </button>
        </div>

        <div className="px-5 py-4 flex items-center justify-center gap-3 bg-[#0f172a] border-t border-[#1e293b]">
          <button
            type="button"
            onClick={takeSnapshot}
            disabled={countdown !== null || !hasPermission}
            className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-white text-[#0f172a] hover:bg-[#f4f2ec] transition-colors disabled:opacity-50"
          >
            Capture Now
          </button>

          <button
            type="button"
            onClick={handleStartCountdown}
            disabled={countdown !== null || !hasPermission}
            className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>3-Second Timer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
