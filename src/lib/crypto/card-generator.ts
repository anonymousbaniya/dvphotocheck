/**
 * Offline PNG Credential Backup Card Generator
 */

import type { VaultRecord } from "./vault";

export function renderConfirmationCard(record: VaultRecord): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const width = 1200;
  const height = 675;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return Promise.reject(new Error("Canvas 2D context unavailable"));
  }

  // Solid archival navy surface with crisp hairline frame
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#1D4ED8";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, width - 80, height - 80);

  // Header
  ctx.fillStyle = "#93C5FD";
  ctx.font = "bold 20px monospace";
  ctx.fillText("U.S. DIVERSITY VISA PROGRAM | ENTRANT BACKUP RECORD", 70, 90);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "14px sans-serif";
  ctx.fillText("OFFLINE CREDENTIAL CARD (GENERATED LOCALLY)", 70, 115);

  ctx.fillStyle = "#1D4ED8";
  ctx.beginPath();
  ctx.roundRect(width - 235, 65, 165, 44, 6);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 20px monospace";
  ctx.fillText(`DV-${record.programYear || "2027"}`, width - 198, 94);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(70, 145);
  ctx.lineTo(width - 70, 145);
  ctx.stroke();

  // Confirmation Number Panel
  ctx.fillStyle = "#1E293B";
  ctx.strokeStyle = "#60A5FA";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(70, 170, width - 140, 115, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#93C5FD";
  ctx.font = "bold 15px monospace";
  ctx.fillText("CONFIRMATION NUMBER (KEEP CONFIDENTIAL):", 95, 204);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 44px monospace";
  ctx.fillText(record.confirmationNumber, 95, 260);

  // Details Grid
  const startY = 330;
  const col1X = 70;
  const col2X = 500;
  const col3X = 850;

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "13px sans-serif";
  ctx.fillText("ENTRANT FULL NAME", col1X, startY);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(record.fullName || "N/A", col1X, startY + 32);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "13px sans-serif";
  ctx.fillText("YEAR OF BIRTH", col2X, startY);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(record.birthYear || "Not set", col2X, startY + 32);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "13px sans-serif";
  ctx.fillText("RESULTS RELEASE", col3X, startY);
  ctx.fillStyle = "#34D399";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(`May ${parseInt(record.programYear || "2027", 10) - 1 || 2026}`, col3X, startY + 32);

  // Instructions Panel
  const disclaimerY = 440;
  ctx.fillStyle = "#0B1120";
  ctx.beginPath();
  ctx.roundRect(70, disclaimerY, width - 140, 145, 8);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("Official Result Check Portal: dvprogram.state.gov", 95, disclaimerY + 35);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "13px sans-serif";
  const lines = [
    "1. The U.S. Department of State never notifies selectees by email, letter, or phone call.",
    "2. Check your status yourself on dvprogram.state.gov using this 16-character number.",
    "3. Generated locally inside your browser on dvphotocheck.tech with zero server uploads.",
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, 95, disclaimerY + 68 + i * 22);
  });

  ctx.fillStyle = "#94A3B8";
  ctx.font = "12px monospace";
  ctx.fillText(
    `Generated locally on ${new Date().toLocaleDateString()} | Zero Server Transmission`,
    70,
    height - 42
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to generate card image blob"));
      },
      "image/png",
      1.0
    );
  });
}
