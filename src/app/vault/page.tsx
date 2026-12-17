"use client";

import React, { useState, useEffect } from "react";
import {
  KeyRound,
  Lock,
  Unlock,
  Plus,
  Copy,
  ExternalLink,
  Trash2,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
} from "lucide-react";
import {
  VAULT_STORAGE_KEY,
  validateConfirmationNumber,
  suggestCharacterCorrections,
  encryptVault,
  decryptVault,
  type VaultRecord,
  type EncryptedVaultEnvelope,
} from "@/lib/crypto/vault";
import { renderConfirmationCard } from "@/lib/crypto/card-generator";

export default function VaultPage() {
  const [records, setRecords] = useState<VaultRecord[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [hasEncryptedData, setHasEncryptedData] = useState(false);
  const [passphrase, setPassphrase] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [confCode, setConfCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [programYear, setProgramYear] = useState("2027");
  const [formPassphrase, setFormPassphrase] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmWipeLocked, setConfirmWipeLocked] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(VAULT_STORAGE_KEY);
      if (stored) {
        try {
          const envelope: EncryptedVaultEnvelope = JSON.parse(stored);
          if (envelope.isEncrypted) {
            setHasEncryptedData(true);
            setIsLocked(true);
          } else {
            setRecords(envelope.plainRecords || []);
            setHasEncryptedData(false);
            setIsLocked(false);
          }
        } catch {
          setVaultError("Stored vault data could not be parsed.");
        }
      }
    }
  }, []);

  const persistVault = async (updatedRecords: VaultRecord[], currentPassphrase?: string) => {
    setRecords(updatedRecords);
    if (typeof window !== "undefined") {
      const envelope = await encryptVault(updatedRecords, currentPassphrase);
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(envelope));
      setHasEncryptedData(envelope.isEncrypted);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    if (typeof window === "undefined") return;

    const stored = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!stored) return;

    try {
      const envelope: EncryptedVaultEnvelope = JSON.parse(stored);
      const decrypted = await decryptVault(envelope, passphrase);
      setRecords(decrypted);
      setIsLocked(false);
      setUnlockError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Incorrect passphrase.";
      setUnlockError(msg);
    }
  };

  const handleLockVault = () => {
    if (hasEncryptedData) {
      setIsLocked(true);
      setRecords([]);
      setPassphrase("");
    }
  };

  const handleWipeLockedVault = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(VAULT_STORAGE_KEY);
    }
    setRecords([]);
    setHasEncryptedData(false);
    setIsLocked(false);
    setPassphrase("");
    setUnlockError(null);
    setConfirmWipeLocked(false);
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = validateConfirmationNumber(confCode);
    if (!validation.isValid) {
      setFormError(validation.error || "Invalid confirmation number.");
      return;
    }

    if (!fullName.trim()) {
      setFormError("Please enter the principal applicant full name.");
      return;
    }

    const newRecord: VaultRecord = {
      id: Math.random().toString(36).substring(2, 9),
      confirmationNumber: validation.cleanCode,
      programYear,
      fullName: fullName.trim(),
      birthYear: birthYear.trim(),
      createdAt: new Date().toISOString(),
    };

    const activePass = formPassphrase || passphrase;
    if (formPassphrase && !passphrase) {
      setPassphrase(formPassphrase);
    }

    const updated = [...records, newRecord];
    await persistVault(updated, activePass);

    setConfCode("");
    setFullName("");
    setBirthYear("");
    setFormPassphrase("");
    setIsAddingNew(false);
  };

  const handleDelete = async (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    await persistVault(updated, passphrase);
    setConfirmDeleteId(null);
  };

  const handleCopyAndOpenPortal = (code: string, id: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 3000);
    window.open("https://dvprogram.state.gov", "_blank", "noopener,noreferrer");
  };

  const handleDownloadCard = async (record: VaultRecord) => {
    setVaultError(null);
    try {
      const blob = await renderConfirmationCard(record);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `DV_Confirmation_Backup_${record.confirmationNumber}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setVaultError("Failed to generate confirmation backup card PNG.");
    }
  };

  const handleDownloadTxt = (record: VaultRecord) => {
    const textContent = `U.S. DIVERSITY VISA LOTTERY CONFIRMATION RECORD
============================================================
Confirmation Number: ${record.confirmationNumber}
Entrant Full Name:   ${record.fullName}
Year of Birth:       ${record.birthYear || "Not set"}
Program Year:        DV-${record.programYear}
Date Saved:          ${new Date(record.createdAt).toLocaleDateString()}

OFFICIAL INSTRUCTIONS:
- Results are released in May on: https://dvprogram.state.gov
- The U.S. State Department never sends selection emails.
- Keep this offline backup safe in case browser storage is cleared.
`;
    const blob = new Blob([textContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DV_Confirmation_${record.confirmationNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const typoSuggestions = confCode ? suggestCharacterCorrections(confCode) : [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#ddd8ce]">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#0f172a] tracking-tight">
            Confirmation Number Vault
          </h1>
          <p className="text-sm text-[#475569] max-w-xl">
            Save your 16-character DV confirmation number locally with optional Web Crypto AES-256-GCM passphrase encryption and printable PNG backup cards.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {hasEncryptedData && !isLocked && (
            <button
              type="button"
              onClick={handleLockVault}
              className="px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors inline-flex items-center gap-1.5"
            >
              <Lock className="w-4 h-4 text-[#92400e]" aria-hidden="true" />
              <span>Lock Vault</span>
            </button>
          )}

          {!isLocked && (
            <button
              type="button"
              onClick={() => setIsAddingNew(!isAddingNew)}
              className="px-4 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save Confirmation Number</span>
            </button>
          )}
        </div>
      </div>

      {vaultError && (
        <div role="alert" className="p-3.5 rounded-md bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] text-xs sm:text-sm">
          {vaultError}
        </div>
      )}

      {/* LOCKED STATE */}
      {isLocked && (
        <div className="max-w-md mx-auto p-6 sm:p-8 rounded-lg bg-white border border-[#ddd8ce] text-center space-y-5">
          <div className="w-12 h-12 rounded-md bg-[#fffbeb] border border-[#fde68a] text-[#92400e] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#0f172a]">
              Vault Locked (AES-GCM 256)
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Enter your passphrase to decrypt your stored confirmation records.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <div>
              <label htmlFor="vault-unlock-passphrase" className="block text-xs font-semibold text-[#0f172a] mb-1">
                Passphrase
              </label>
              <input
                id="vault-unlock-passphrase"
                type="password"
                placeholder="Enter passphrase"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                className="w-full px-3.5 min-h-[44px] text-sm rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
              />
            </div>

            {unlockError && (
              <p role="alert" className="text-xs text-[#9f1239] font-semibold">
                {unlockError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 rounded-md text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" aria-hidden="true" />
              <span>Unlock Vault</span>
            </button>
          </form>

          <div className="pt-3 border-t border-[#ddd8ce] space-y-2.5">
            <p className="text-xs text-[#475569]">
              Encrypted strictly in your browser. Lost passphrases cannot be recovered.
            </p>
            {!confirmWipeLocked ? (
              <button
                type="button"
                onClick={() => setConfirmWipeLocked(true)}
                className="px-3 min-h-[40px] text-xs font-semibold text-[#9f1239] hover:underline"
              >
                Forgot passphrase? Reset locked vault
              </button>
            ) : (
              <div className="p-3 rounded-md bg-[#fff1f2] border border-[#fecdd3] space-y-2">
                <p className="text-xs text-[#9f1239] font-medium">
                  This permanently erases the encrypted vault stored in this browser.
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleWipeLockedVault}
                    className="px-3.5 min-h-[40px] rounded-md text-xs font-semibold bg-[#9f1239] text-white"
                  >
                    Erase Vault Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmWipeLocked(false)}
                    className="px-3.5 min-h-[40px] rounded-md text-xs font-semibold bg-white border border-[#7c8594] text-[#0f172a]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* UNLOCKED STATE */}
      {!isLocked && (
        <div className="space-y-6">
          {isAddingNew && (
            <div className="p-5 sm:p-6 rounded-lg bg-white border border-[#ddd8ce] space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#ddd8ce]">
                <h2 className="text-base font-bold text-[#0f172a] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
                  <span>New Confirmation Record</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 min-h-[36px] text-xs font-semibold text-[#475569] hover:text-[#0f172a]"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleSaveRecord} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="vault-conf-code" className="block text-xs font-bold text-[#0f172a]">
                      16-Character Confirmation Number *
                    </label>
                    <input
                      id="vault-conf-code"
                      type="text"
                      placeholder="16-character alphanumeric code"
                      value={confCode}
                      onChange={(e) => setConfCode(e.target.value.toUpperCase())}
                      maxLength={18}
                      className="w-full px-3 min-h-[44px] text-xs sm:text-sm font-mono tracking-wider rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
                    />
                    {typoSuggestions.length > 0 && (
                      <p className="text-[11px] text-[#1d4ed8]">
                        Double-check easily confused characters such as 0 (zero) vs O (letter).
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="vault-program-year" className="block text-xs font-bold text-[#0f172a]">
                      Program Year
                    </label>
                    <select
                      id="vault-program-year"
                      value={programYear}
                      onChange={(e) => setProgramYear(e.target.value)}
                      className="w-full px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
                    >
                      <option value="2027">DV-2027 (Results May 2026)</option>
                      <option value="2026">DV-2026 (Results May 2025)</option>
                      <option value="2025">DV-2025</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="vault-full-name" className="block text-xs font-bold text-[#0f172a]">
                      Entrant Full Name *
                    </label>
                    <input
                      id="vault-full-name"
                      type="text"
                      placeholder="LAST NAME, First Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="vault-birth-year" className="block text-xs font-bold text-[#0f172a]">
                      Year of Birth (YYYY)
                    </label>
                    <input
                      id="vault-birth-year"
                      type="text"
                      placeholder="4-digit year"
                      value={birthYear}
                      onChange={(e) => setBirthYear(e.target.value)}
                      maxLength={4}
                      className="w-full px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#ddd8ce] space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label htmlFor="vault-form-passphrase" className="font-bold text-[#0f172a] inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#1d4ed8]" aria-hidden="true" />
                      <span>Optional Encryption Passphrase</span>
                    </label>
                    <span className="text-[11px] text-[#475569]">
                      Leave blank for unencrypted local browser storage
                    </span>
                  </div>
                  <input
                    id="vault-form-passphrase"
                    type="password"
                    placeholder="Enter PIN or passphrase to encrypt with AES-GCM"
                    value={formPassphrase}
                    onChange={(e) => setFormPassphrase(e.target.value)}
                    className="w-full px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-[#9f1239] font-semibold">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingNew(false)}
                    className="px-4 min-h-[44px] text-xs font-semibold rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white"
                  >
                    Save to Local Vault
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Stored Records */}
          <div className="space-y-4">
            {records.length === 0 ? (
              <div className="p-10 rounded-lg bg-white border border-[#ddd8ce] text-center space-y-3">
                <div className="w-12 h-12 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] text-[#1d4ed8] flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-[#0f172a]">
                  No Confirmation Numbers Stored
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] max-w-sm mx-auto">
                  Save your 16-character confirmation number after submitting on dvprogram.state.gov so you can export an offline backup card.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(true)}
                  className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] text-white hover:bg-[#1e40af]"
                >
                  Save First Confirmation Number
                </button>
              </div>
            ) : (
              records.map((rec) => (
                <div
                  key={rec.id}
                  className="p-5 sm:p-6 rounded-lg bg-white border border-[#ddd8ce] space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ddd8ce]">
                    <div>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe] font-bold uppercase">
                        DV-{rec.programYear}
                      </span>
                      <h2 className="text-lg font-bold text-[#0f172a] mt-1.5">
                        {rec.fullName}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      {confirmDeleteId === rec.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDelete(rec.id)}
                            className="px-3 min-h-[38px] text-xs font-semibold rounded-md bg-[#9f1239] text-white"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 min-h-[38px] text-xs font-semibold rounded-md border border-[#7c8594] bg-white text-[#0f172a]"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rec.id)}
                          aria-label={`Delete record for ${rec.fullName}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#475569] hover:text-[#9f1239] rounded-md transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-mono text-[#475569] block">
                        CONFIRMATION NUMBER
                      </span>
                      <span className="text-xl sm:text-2xl font-bold font-mono tracking-wider text-[#0f172a] select-all">
                        {rec.confirmationNumber}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyAndOpenPortal(rec.confirmationNumber, rec.id)}
                      className="px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center justify-center gap-2"
                    >
                      {copiedId === rec.id ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Copied! Opening Portal...</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copy &amp; Open dvprogram.state.gov</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                    <div className="p-2.5 rounded-sm bg-[#fcfbf9] border border-[#ddd8ce]">
                      <span className="text-[#475569] block text-[10px]">BIRTH YEAR</span>
                      <span className="font-bold text-[#0f172a]">
                        {rec.birthYear || "Not set"}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-sm bg-[#fcfbf9] border border-[#ddd8ce]">
                      <span className="text-[#475569] block text-[10px]">RESULTS RELEASE</span>
                      <span className="font-bold text-[#065f46]">
                        May {parseInt(rec.programYear, 10) - 1 || 2026}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-sm bg-[#fcfbf9] border border-[#ddd8ce] col-span-2 sm:col-span-1">
                      <span className="text-[#475569] block text-[10px]">SAVED DATE</span>
                      <span className="font-bold text-[#0f172a]">
                        {new Date(rec.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadCard(rec)}
                      className="flex-1 min-w-[200px] min-h-[44px] px-4 rounded-md text-xs sm:text-sm font-semibold bg-white text-[#0f172a] hover:bg-[#f4f2ec] transition-colors inline-flex items-center justify-center gap-2 border border-[#7c8594]"
                    >
                      <ImageIcon className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
                      <span>Download Backup Card (PNG)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadTxt(rec)}
                      className="min-h-[44px] px-4 rounded-md text-xs sm:text-sm font-semibold bg-white text-[#0f172a] hover:bg-[#f4f2ec] transition-colors inline-flex items-center justify-center gap-2 border border-[#7c8594]"
                    >
                      <FileText className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                      <span>Save as .TXT</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
