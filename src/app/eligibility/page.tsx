"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Search,
  Globe2,
  Briefcase,
  GraduationCap,
  Users,
  Camera,
  X,
} from "lucide-react";
import {
  COUNTRIES,
  SAMPLE_ONET_OCCUPATIONS,
  type ONetOccupation,
} from "@/lib/constants/countries";
import { cn } from "@/lib/utils";

export default function EligibilityCalculatorPage() {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  const [selectedCountryName, setSelectedCountryName] = useState("Nepal");
  const [countrySearch, setCountrySearch] = useState("");

  const [isCrossChargeable, setIsCrossChargeable] = useState(false);
  const [spouseCountryName, setSpouseCountryName] = useState("");

  const [qualificationType, setQualificationType] = useState<"education" | "work">("education");
  const [hasHighSchoolDiploma, setHasHighSchoolDiploma] = useState<boolean>(true);
  const [hasGEDOnly, setHasGEDOnly] = useState(false);

  const [selectedJob, setSelectedJob] = useState<ONetOccupation>(SAMPLE_ONET_OCCUPATIONS[0]);
  const [hasTwoYearsExperience, setHasTwoYearsExperience] = useState(true);

  const [maritalStatus, setMaritalStatus] = useState<
    "single" | "married_foreign" | "married_us" | "divorced"
  >("single");
  const [childCount, setChildCount] = useState<number>(0);

  const primaryCountry = useMemo(() => {
    return (
      COUNTRIES.find((c) => c.name.toLowerCase() === selectedCountryName.toLowerCase()) ||
      COUNTRIES[0]
    );
  }, [selectedCountryName]);

  const spouseCountry = useMemo(() => {
    if (!spouseCountryName) return null;
    return COUNTRIES.find((c) => c.name.toLowerCase() === spouseCountryName.toLowerCase()) || null;
  }, [spouseCountryName]);

  const isDirectlyEligible = primaryCountry.isEligible;
  const isSpouseEligible = Boolean(spouseCountry?.isEligible);
  const activeCrossChargeable = !isDirectlyEligible && isCrossChargeable && isSpouseEligible;
  const isChargeabilityPassed = isDirectlyEligible || activeCrossChargeable;

  const isEducationQualified =
    qualificationType === "education" && hasHighSchoolDiploma && !hasGEDOnly;
  const isWorkQualified =
    qualificationType === "work" && selectedJob.qualifies && hasTwoYearsExperience;
  const isEducationWorkPassed = isEducationQualified || isWorkQualified;

  const totalPhotosNeeded = 1 + (maritalStatus === "married_foreign" ? 1 : 0) + childCount;

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.region.toLowerCase().includes(query)
    );
  }, [countrySearch]);

  const handleSelectCountry = (countryName: string) => {
    setSelectedCountryName(countryName);
    const chosen = COUNTRIES.find((c) => c.name === countryName);
    if (chosen?.isEligible) {
      setIsCrossChargeable(false);
      setSpouseCountryName("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Editorial Header */}
      <div className="pb-5 border-b border-[#ddd8ce] space-y-2">
        <h1 className="font-editorial text-3xl sm:text-4xl text-[#0f172a] tracking-tight">
          Diversity Visa Eligibility Calculator
        </h1>
        <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
          Check statutory eligibility under 22 C.F.R. § 42.33 by country of birth, cross-chargeability, education or O*NET work experience, and family derivative photo count.
        </p>
      </div>

      {/* 3-Step Wizard Tabs */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3" role="tablist" aria-label="Eligibility steps">
        {[
          { step: 1, label: "1. Country & Nativity" },
          { step: 2, label: "2. Education / O*NET" },
          { step: 3, label: "3. Family & Photos" },
        ].map((item) => {
          const isActive = currentStep === item.step;
          const isCompleted = currentStep > item.step;

          return (
            <button
              key={item.step}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-current={isActive ? "step" : undefined}
              onClick={() => setCurrentStep(item.step as 1 | 2 | 3)}
              className={cn(
                "px-3 min-h-[48px] rounded-md border text-left transition-colors flex items-center gap-2.5",
                isActive
                  ? "bg-[#eff6ff] border-[#1d4ed8] text-[#0f172a]"
                  : isCompleted
                  ? "bg-[#f4f2ec] border-[#ddd8ce] text-[#0f172a]"
                  : "bg-white border-[#ddd8ce] text-[#475569] hover:border-[#7c8594]"
              )}
            >
              <span
                className={cn(
                  "w-6 h-6 rounded-sm flex items-center justify-center text-xs font-mono font-bold shrink-0",
                  isActive
                    ? "bg-[#1d4ed8] text-white"
                    : isCompleted
                    ? "bg-[#059669] text-white"
                    : "bg-[#f4f2ec] text-[#334155] border border-[#ddd8ce]"
                )}
              >
                {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : item.step}
              </span>
              <span className="text-xs sm:text-sm font-semibold truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* STEP 1: Country of Chargeability */}
      {currentStep === 1 && (
        <div className="p-5 sm:p-8 rounded-lg bg-white border border-[#ddd8ce] space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#0f172a] flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <span>Step 1: What is your country of birth?</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Eligibility depends on your <strong>country of birth (nativity)</strong>, not your current citizenship, passport, or residence.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="country-search-input" className="text-xs font-bold text-[#0f172a]">
                Search and select your birth country:
              </label>
              <span className="font-mono text-[11px] text-[#475569]">
                Showing {filteredCountries.length} of {COUNTRIES.length}
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="country-search-input"
                type="text"
                placeholder="Type a country or region..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                className="w-full pl-9 pr-10 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-[#fcfbf9] text-[#0f172a]"
              />
              {countrySearch && (
                <button
                  type="button"
                  onClick={() => setCountrySearch("")}
                  aria-label="Clear country search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#475569] hover:text-[#0f172a]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {filteredCountries.length === 0 ? (
              <div className="p-6 rounded-md border border-dashed border-[#ddd8ce] bg-[#fcfbf9] text-center space-y-2">
                <p className="text-xs sm:text-sm text-[#475569]">
                  No countries match &quot;{countrySearch}&quot;.
                </p>
                <button
                  type="button"
                  onClick={() => setCountrySearch("")}
                  className="px-3 min-h-[36px] text-xs font-semibold text-[#1d4ed8] hover:underline"
                >
                  Reset filter
                </button>
              </div>
            ) : (
              <div
                role="listbox"
                aria-label="Countries list"
                className="max-h-56 overflow-y-auto divide-y divide-[#ddd8ce] rounded-md border border-[#7c8594] bg-[#fcfbf9]"
              >
                {filteredCountries.map((c) => {
                  const isSelected = c.name === primaryCountry.name;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectCountry(c.name)}
                      className={cn(
                        "w-full px-3.5 min-h-[44px] flex items-center justify-between gap-2 text-left text-xs sm:text-sm transition-colors",
                        isSelected
                          ? "bg-[#eff6ff] text-[#0f172a] font-bold"
                          : "bg-white text-[#334155] hover:bg-[#f4f2ec]"
                      )}
                    >
                      <span>
                        {c.name}{" "}
                        <span className="text-xs font-normal text-[#575e6d]">({c.region})</span>
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm border shrink-0",
                          c.isEligible
                            ? "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]"
                            : "bg-[#fff1f2] text-[#9f1239] border-[#fecdd3]"
                        )}
                      >
                        {c.isEligible ? "ELIGIBLE" : "INELIGIBLE"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Country Verdict Banner */}
          {isDirectlyEligible ? (
            <div className="p-4 rounded-md bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">
                  {primaryCountry.name} is eligible for the DV Lottery.
                </p>
                <p className="text-xs mt-0.5">
                  Region: {primaryCountry.region}. You qualify under native country chargeability.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-md bg-[#fff1f2] border border-[#fecdd3] text-[#9f1239] space-y-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-[#e11d48] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">
                    {primaryCountry.name} is not directly eligible for the DV Program.
                  </p>
                  <p className="text-xs mt-1 leading-relaxed">
                    More than 50,000 nationals from {primaryCountry.name} immigrated to the U.S. over the previous five years. You may still enter through spouse cross-chargeability if applicable.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#fecdd3] space-y-3 text-[#0f172a]">
                <p className="font-mono text-xs font-bold uppercase tracking-wider">
                  Cross-Chargeability Option (INA § 202(b))
                </p>

                <label htmlFor="cross-chargeability-checkbox" className="flex items-center gap-2.5 text-xs font-semibold min-h-[36px]">
                  <input
                    id="cross-chargeability-checkbox"
                    type="checkbox"
                    checked={isCrossChargeable}
                    onChange={(e) => setIsCrossChargeable(e.target.checked)}
                    className="w-4 h-4 accent-[#1d4ed8]"
                  />
                  <span>My spouse was born in an eligible country</span>
                </label>

                {isCrossChargeable && (
                  <div className="pl-6 space-y-2">
                    <label htmlFor="spouse-country-select" className="block text-xs font-semibold text-[#334155]">
                      Spouse&apos;s country of birth:
                    </label>
                    <select
                      id="spouse-country-select"
                      value={spouseCountryName}
                      onChange={(e) => setSpouseCountryName(e.target.value)}
                      className="w-full px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-white text-[#0f172a]"
                    >
                      <option value="">Select spouse birth country...</option>
                      {COUNTRIES.filter((c) => c.isEligible).map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name} ({c.region})
                        </option>
                      ))}
                    </select>

                    {spouseCountry?.isEligible && (
                      <div className="p-3 rounded-md bg-[#ecfdf5] border border-[#a7f3d0] text-[#065f46] text-xs flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          <strong>Qualified via {spouseCountry.name}.</strong> Both spouses must be issued visas and enter the U.S. together.
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-6 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center gap-2"
            >
              <span>Continue to Education &amp; Work</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Education vs Work Experience */}
      {currentStep === 2 && (
        <div className="p-5 sm:p-8 rounded-lg bg-white border border-[#ddd8ce] space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#0f172a] flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <span>Step 2: Education or Qualifying Work Experience</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              You must satisfy <strong>either</strong> the high school education requirement <strong>or</strong> the two-year work experience requirement.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-1 rounded-md bg-[#f4f2ec] border border-[#ddd8ce]" role="tablist" aria-label="Qualification path">
            <button
              type="button"
              role="tab"
              aria-selected={qualificationType === "education"}
              onClick={() => setQualificationType("education")}
              className={cn(
                "min-h-[44px] px-4 rounded-sm text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2",
                qualificationType === "education"
                  ? "bg-white text-[#1d4ed8] border border-[#ddd8ce]"
                  : "text-[#334155] hover:text-[#0f172a]"
              )}
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Path A: High School Education</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={qualificationType === "work"}
              onClick={() => setQualificationType("work")}
              className={cn(
                "min-h-[44px] px-4 rounded-sm text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2",
                qualificationType === "work"
                  ? "bg-white text-[#1d4ed8] border border-[#ddd8ce]"
                  : "text-[#334155] hover:text-[#0f172a]"
              )}
            >
              <Briefcase className="w-4 h-4" aria-hidden="true" />
              <span>Path B: O*NET Work Experience</span>
            </button>
          </div>

          {qualificationType === "education" && (
            <div className="p-5 rounded-md bg-[#fcfbf9] border border-[#ddd8ce] space-y-4">
              <h3 className="text-sm font-bold text-[#0f172a]">
                High School Education Criteria
              </h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Requires successful completion of a formal 12-year elementary and secondary education course comparable to a U.S. high school diploma.
              </p>

              <div className="space-y-2.5 pt-1">
                <label htmlFor="edu-diploma" className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0f172a] font-medium min-h-[36px]">
                  <input
                    id="edu-diploma"
                    type="checkbox"
                    checked={hasHighSchoolDiploma}
                    onChange={(e) => setHasHighSchoolDiploma(e.target.checked)}
                    className="w-4 h-4 accent-[#1d4ed8]"
                  />
                  <span>I have completed a formal 12-year high school curriculum or university degree.</span>
                </label>

                <label htmlFor="edu-ged" className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0f172a] font-medium min-h-[36px]">
                  <input
                    id="edu-ged"
                    type="checkbox"
                    checked={hasGEDOnly}
                    onChange={(e) => setHasGEDOnly(e.target.checked)}
                    className="w-4 h-4 accent-[#1d4ed8]"
                  />
                  <span>My only certificate is a GED, equivalency certificate, or correspondence course.</span>
                </label>
              </div>

              {hasGEDOnly && (
                <div role="alert" className="p-3.5 rounded-md bg-[#fffbeb] border border-[#fde68a] text-[#92400e] text-xs leading-relaxed">
                  <strong>Warning:</strong> Equivalency certificates (such as the GED) and correspondence degrees are not accepted for DV education qualification. Switch to Path B to verify qualifying work experience.
                </div>
              )}
            </div>
          )}

          {qualificationType === "work" && (
            <div className="p-5 rounded-md bg-[#fcfbf9] border border-[#ddd8ce] space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#0f172a]">
                    U.S. Department of Labor O*NET Criteria
                  </h3>
                  <p className="text-xs text-[#475569] mt-1">
                    Requires 2 years of experience within the past 5 years in an occupation classified as <strong>Job Zone 4 or 5</strong> with SVP &ge; 7.0.
                  </p>
                </div>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe] font-semibold shrink-0">
                  onetonline.org
                </span>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="onet-job-select" className="block text-xs font-bold text-[#0f172a]">
                  Select an occupation to check Job Zone &amp; SVP:
                </label>
                <select
                  id="onet-job-select"
                  value={selectedJob.code}
                  onChange={(e) => {
                    const found = SAMPLE_ONET_OCCUPATIONS.find((o) => o.code === e.target.value);
                    if (found) setSelectedJob(found);
                  }}
                  className="w-full px-3 min-h-[44px] text-xs sm:text-sm rounded-md border border-[#7c8594] bg-white text-[#0f172a]"
                >
                  {SAMPLE_ONET_OCCUPATIONS.map((job) => (
                    <option key={job.code} value={job.code}>
                      {job.title} (Job Zone {job.jobZone}, SVP {job.svp}: {job.qualifies ? "Qualifies" : "Does not qualify"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3.5 rounded-md border border-[#ddd8ce] bg-white flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[#475569] text-[10px] block">O*NET RATING</span>
                  <span className="font-bold text-[#0f172a]">
                    Zone {selectedJob.jobZone} · SVP {selectedJob.svp}
                  </span>
                </div>
                <span
                  className={cn(
                    "text-[11px] font-bold px-2.5 py-0.5 rounded-sm border",
                    selectedJob.qualifies
                      ? "bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]"
                      : "bg-[#fff1f2] text-[#9f1239] border-[#fecdd3]"
                  )}
                >
                  {selectedJob.qualifies ? "QUALIFYING" : "NOT QUALIFYING"}
                </span>
              </div>

              <label htmlFor="work-two-years" className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0f172a] font-medium min-h-[36px]">
                <input
                  id="work-two-years"
                  type="checkbox"
                  checked={hasTwoYearsExperience}
                  onChange={(e) => setHasTwoYearsExperience(e.target.checked)}
                  className="w-4 h-4 accent-[#1d4ed8]"
                />
                <span>I have at least 2 full years of experience in this role within the last 5 years.</span>
              </label>
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="px-6 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center gap-2"
            >
              <span>Continue to Family &amp; Photos</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Family Derivatives & Final Verdict */}
      {currentStep === 3 && (
        <div className="p-5 sm:p-8 rounded-lg bg-white border border-[#ddd8ce] space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#0f172a] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1d4ed8]" aria-hidden="true" />
              <span>Step 3: Family Derivatives &amp; Photo Count</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              You must include your legal spouse and all unmarried children under 21 on your entry, even if they will not immigrate with you.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#0f172a]">
              What is your current legal marital status?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              {[
                { value: "single", label: "Unmarried / Single" },
                { value: "married_foreign", label: "Married (Spouse is not a U.S. citizen/LPR)" },
                { value: "married_us", label: "Married (Spouse is U.S. citizen or LPR)" },
                { value: "divorced", label: "Legally Divorced or Widowed" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={maritalStatus === opt.value}
                  onClick={() =>
                    setMaritalStatus(
                      opt.value as "single" | "married_foreign" | "married_us" | "divorced"
                    )
                  }
                  className={cn(
                    "p-3.5 min-h-[44px] rounded-md border text-left font-semibold transition-colors",
                    maritalStatus === opt.value
                      ? "bg-[#eff6ff] border-[#1d4ed8] text-[#0f172a]"
                      : "bg-[#fcfbf9] border-[#7c8594] text-[#334155] hover:bg-[#f4f2ec]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-bold text-[#0f172a]">
              <label htmlFor="child-count-slider">
                Number of Unmarried Children Under Age 21:
              </label>
              <span className="font-mono text-[#1d4ed8] text-base">{childCount}</span>
            </div>
            <input
              id="child-count-slider"
              type="range"
              min="0"
              max="10"
              step="1"
              value={childCount}
              onChange={(e) => setChildCount(parseInt(e.target.value, 10))}
              className="w-full accent-[#1d4ed8] h-2"
            />
            <p className="text-xs text-[#475569] leading-relaxed">
              Includes biological children, legally adopted children, and stepchildren under 21 who are unmarried.
            </p>
          </div>

          {/* Final Eligibility Verdict */}
          <div
            className={cn(
              "p-5 sm:p-6 rounded-lg border space-y-4",
              isChargeabilityPassed && isEducationWorkPassed
                ? "bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]"
                : "bg-[#fff1f2] border-[#fecdd3] text-[#9f1239]"
            )}
          >
            <div className="flex items-start gap-3.5">
              {isChargeabilityPassed && isEducationWorkPassed ? (
                <CheckCircle2 className="w-7 h-7 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="w-7 h-7 text-[#e11d48] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <h3 className="text-base sm:text-lg font-bold tracking-tight">
                  {isChargeabilityPassed && isEducationWorkPassed
                    ? "Eligible to Enter the Diversity Visa Program"
                    : "Not Qualified Under Current Inputs"}
                </h3>
                <p className="text-xs sm:text-sm mt-1 leading-relaxed">
                  {isChargeabilityPassed && isEducationWorkPassed
                    ? `You meet statutory chargeability (${
                        activeCrossChargeable && spouseCountry
                          ? `${primaryCountry.name} via spouse ${spouseCountry.name}`
                          : `${primaryCountry.name}, ${primaryCountry.region}`
                      }) and the education or work experience requirement.`
                    : "Review your country of birth / cross-chargeability or education / O*NET work qualification in Steps 1 and 2."}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-current/20 text-xs space-y-2 text-[#0f172a]">
              <div className="flex items-center justify-between font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-[#1d4ed8]" aria-hidden="true" />
                  <span>Required Photographs for Submission</span>
                </span>
                <span className="font-mono text-sm">
                  {totalPhotosNeeded} {totalPhotosNeeded === 1 ? "Photo" : "Photos"}
                </span>
              </div>

              <ul className="list-disc pl-5 space-y-1 text-xs text-[#334155]">
                <li>
                  <strong>1 Principal Applicant Photo</strong> (600×600 px JPEG)
                </li>
                {maritalStatus === "married_foreign" && (
                  <li>
                    <strong>1 Spouse Photo</strong> (taken within 6 months, plain white background)
                  </li>
                )}
                {childCount > 0 && (
                  <li>
                    <strong>
                      {childCount} Child Photo{childCount > 1 ? "s" : ""}
                    </strong>{" "}
                    (individual 600×600 px photo per child)
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="px-4 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-white border border-[#7c8594] text-[#0f172a] hover:bg-[#f4f2ec] transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Step 2</span>
            </button>

            <Link
              href="/crop"
              className="px-6 min-h-[44px] rounded-md text-xs sm:text-sm font-semibold bg-[#1d4ed8] hover:bg-[#1e40af] text-white transition-colors inline-flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Prepare {totalPhotosNeeded} {totalPhotosNeeded === 1 ? "Photo" : "Photos"} in Crop Studio</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
