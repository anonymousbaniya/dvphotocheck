"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Printer,
  Download,
  Upload,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Calendar,
  Award,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ChecklistItem {
  id: string;
  phase: "entry" | "post_selection";
  category: string;
  title: string;
  description: string;
  tips: string;
  completed: boolean;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: "chk-01",
    phase: "entry",
    category: "1. Identification & Nativity",
    title: "Verify Country of Chargeability & Passport Details",
    description: "Confirm your birth country eligibility or establish cross-chargeability through your spouse.",
    tips: "Your legal name spelling and date of birth must match your government birth certificate and passport exactly.",
    completed: false,
  },
  {
    id: "chk-02",
    phase: "entry",
    category: "2. Biometric Photos",
    title: "Capture & Crop Principal Applicant Photo",
    description: "Ensure 600×600 px square, strictly under 240 KB, 50%–69% head height, plain white background.",
    tips: "Must be taken within the last 6 months. No eyeglasses, uniforms, or digitally cut-out backgrounds.",
    completed: false,
  },
  {
    id: "chk-03",
    phase: "entry",
    category: "2. Biometric Photos",
    title: "Capture & Verify Spouse & Child Photos",
    description: "Prepare individual compliant 600×600 px photos for each family derivative listed.",
    tips: "Even infants must have an individual photo taken against a plain white sheet with eyes open and no parent hands in frame.",
    completed: false,
  },
  {
    id: "chk-04",
    phase: "entry",
    category: "3. Form Submission",
    title: "Submit Electronic Entry on dvprogram.state.gov",
    description: "Complete Part 1 (Entrant Information) and Part 2 (Derivatives) on the official government portal.",
    tips: "Electronic registration on dvprogram.state.gov is free. Submitting more than once per person per year disqualifies all entries.",
    completed: false,
  },
  {
    id: "chk-05",
    phase: "entry",
    category: "4. Confirmation Archival",
    title: "Save Confirmation Number in Encrypted Vault",
    description: "Store your 16-character confirmation number and download a backup card.",
    tips: "The State Department never sends winner emails. Without your confirmation number, you cannot check May results.",
    completed: false,
  },
  {
    id: "chk-06",
    phase: "post_selection",
    category: "1. Results & Case Number",
    title: "Check Entrant Status Check (ESC) in May",
    description: "Log into dvprogram.state.gov with your confirmation number to view your status.",
    tips: "If selected, print and save your Selection Notification Letter showing your Regional Case Number (e.g. 2026AF00012345).",
    completed: false,
  },
  {
    id: "chk-07",
    phase: "post_selection",
    category: "2. DS-260 Visa Application",
    title: "Submit Form DS-260 on CEAC Portal",
    description: "Complete the online immigrant visa application for yourself and each family member on ceac.state.gov.",
    tips: "Submit early once selected. Visas are capped at roughly 55,000 globally and scheduled by regional Case Number rank.",
    completed: false,
  },
  {
    id: "chk-08",
    phase: "post_selection",
    category: "3. Civil Documents Gathering",
    title: "Collect Certified Civil Records & English Translations",
    description: "Gather original birth certificates, marriage certificates, police clearances, and education records.",
    tips: "Police certificates are required from every country where you lived for 6+ months (12+ months outside current residence) since age 16.",
    completed: false,
  },
  {
    id: "chk-09",
    phase: "post_selection",
    category: "4. Medical & Interview",
    title: "Complete Authorized Panel Physician Medical Exam",
    description: "Schedule an immigrant medical examination and vaccination review prior to interview day.",
    tips: "Medical exams must be performed only by embassy-designated panel physicians.",
    completed: false,
  },
  {
    id: "chk-10",
    phase: "post_selection",
    category: "4. Medical & Interview",
    title: 'Attend Consular Interview with $330 Fee & 2x2" Photos',
    description: 'Bring original documents, two physical 2×2" photos per applicant, and pay the $330 fee at the embassy cashier.',
    tips: "The $330 fee per person is non-refundable and paid in person at the embassy on interview day.",
    completed: false,
  },
];

const STORAGE_KEY = "dv_checklist_v1";

export default function ChecklistPage() {
  const [items, setItems] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);
  const [activePhase, setActivePhase] = useState<"entry" | "post_selection">("entry");
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [notice, setNotice] = useState<{ type: "info" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        } catch {
          // Fallback to default
        }
      }
    }
  }, []);

  const saveItems = (updated: ChecklistItem[]) => {
    setItems(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const toggleItem = (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveItems(updated);
  };

  const handleConfirmReset = () => {
    saveItems(DEFAULT_CHECKLIST);
    setConfirmReset(false);
    setNotice({ type: "info", text: "Checklist progress reset to default." });
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DV_Checklist_Progress_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ type: "info", text: "Exported checklist progress as JSON." });
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          saveItems(parsed);
          setNotice({ type: "info", text: "Checklist backup imported." });
        } else {
          setNotice({ type: "error", text: "Invalid checklist JSON format." });
        }
      } catch {
        setNotice({ type: "error", text: "Could not read checklist JSON file." });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const phaseItems = items.filter((item) => item.phase === activePhase);
  const completedCount = phaseItems.filter((item) => item.completed).length;
  const progressPct = Math.round((completedCount / (phaseItems.length || 1)) * 100);
  const categories = Array.from(new Set(phaseItems.map((item) => item.category)));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#ddd8ce]">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#0f172a] tracking-tight">
            DV Application &amp; Selectee Checklist
          </h1>
          <p className="text-sm text-[#475569] max-w-xl">
            Track entry preparation and post-selection consular steps. Progress saves automatically in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print checklist"
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-semibold rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            aria-label="Export JSON backup"
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-semibold rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export</span>
          </button>

          <label
            htmlFor="checklist-import-input"
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-semibold rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Import</span>
            <input
              id="checklist-import-input"
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="sr-only"
            />
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              aria-label="Reset progress"
              className="inline-flex items-center gap-1.5 px-3 min-h-[44px] text-xs font-semibold rounded-md bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#fff1f2] hover:text-[#9f1239] transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 min-h-[44px] text-xs font-semibold rounded-md bg-[#9f1239] text-white"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 min-h-[44px] text-xs font-semibold rounded-md border border-[#7c8594] bg-white text-[#0f172a]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={cn(
            "p-3.5 rounded-md border text-xs sm:text-sm flex items-center justify-between gap-3",
            notice.type === "error"
              ? "bg-[#fff1f2] border-[#fecdd3] text-[#9f1239]"
              : "bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]"
          )}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Phase Tabs */}
      <div
        role="tablist"
        aria-label="Application phase"
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-md bg-[#f4f2ec] border border-[#ddd8ce]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activePhase === "entry"}
          onClick={() => setActivePhase("entry")}
          className={cn(
            "min-h-[44px] px-4 rounded-sm text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2",
            activePhase === "entry"
              ? "bg-white text-[#1d4ed8] border border-[#ddd8ce]"
              : "text-[#334155] hover:text-[#0f172a]"
          )}
        >
          <Calendar className="w-4 h-4" aria-hidden="true" />
          <span>Phase 1: Entry Preparation (Oct to Nov)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activePhase === "post_selection"}
          onClick={() => setActivePhase("post_selection")}
          className={cn(
            "min-h-[44px] px-4 rounded-sm text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2",
            activePhase === "post_selection"
              ? "bg-white text-[#1d4ed8] border border-[#ddd8ce]"
              : "text-[#334155] hover:text-[#0f172a]"
          )}
        >
          <Award className="w-4 h-4" aria-hidden="true" />
          <span>Phase 2: Selectee Roadmap (May to Sep)</span>
        </button>
      </div>

      {/* Progress Meter */}
      <div className="p-5 rounded-lg bg-white border border-[#ddd8ce] space-y-3">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
          <span className="text-[#0f172a]">Phase Readiness Progress</span>
          <span className="font-mono text-[#1d4ed8]">
            {completedCount} / {phaseItems.length} ({progressPct}%)
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Phase completion percentage"
          className="w-full h-3 rounded-sm bg-[#f4f2ec] border border-[#ddd8ce] overflow-hidden"
        >
          <div
            className="h-full bg-[#1d4ed8] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Checklist Groups */}
      <div className="space-y-6">
        {categories.map((cat) => {
          const catItems = phaseItems.filter((i) => i.category === cat);
          return (
            <section key={cat} className="space-y-2.5">
              <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#475569]">
                {cat}
              </h2>

              <div className="divide-y divide-[#ddd8ce] border border-[#ddd8ce] rounded-lg bg-white overflow-hidden">
                {catItems.map((item) => {
                  const isExpanded = expandedTipId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "p-4 sm:p-5 transition-colors",
                        item.completed ? "bg-[#ecfdf5]/40" : "bg-white"
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <label
                          htmlFor={`checkbox-${item.id}`}
                          className="flex items-start gap-3.5 flex-1 min-w-0"
                        >
                          <input
                            id={`checkbox-${item.id}`}
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleItem(item.id)}
                            className="mt-1 w-5 h-5 accent-[#1d4ed8] rounded-sm shrink-0"
                          />
                          <span className="space-y-1">
                            <span
                              className={cn(
                                "block text-sm sm:text-base font-bold",
                                item.completed
                                  ? "line-through text-[#575e6d]"
                                  : "text-[#0f172a]"
                              )}
                            >
                              {item.title}
                            </span>
                            <span className="block text-xs sm:text-sm text-[#475569] leading-relaxed">
                              {item.description}
                            </span>
                          </span>
                        </label>

                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedTipId(isExpanded ? null : item.id)}
                          aria-label={`Toggle guidance for ${item.title}`}
                          className="min-w-[44px] min-h-[44px] -my-1 -mr-1 inline-flex items-center justify-center rounded-md text-[#475569] hover:text-[#0f172a] hover:bg-[#f4f2ec] shrink-0"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="mt-3 ml-8 p-3.5 rounded-md bg-[#f4f2ec] border border-[#ddd8ce] text-xs text-[#334155] leading-relaxed">
                          <span className="font-bold text-[#0f172a] block mb-1">
                            Official Rule Note
                          </span>
                          {item.tips}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="p-5 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#0f172a]">
            Need 600×600 px or 2×2&quot; interview photos?
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Frame your photograph with optical head and eye guides in Crop Studio.
          </p>
        </div>
        <Link
          href="/crop"
          className="px-5 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center justify-center shrink-0"
        >
          Open Crop Studio
        </Link>
      </div>
    </div>
  );
}
