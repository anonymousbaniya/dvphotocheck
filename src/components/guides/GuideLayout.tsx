import React from "react";
import Link from "next/link";
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  buildBreadcrumbJsonLd,
} from "@/lib/seo/metadata";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  KeyRound,
  FileText,
  HelpCircle,
  ShieldAlert,
  Calendar,
  TrendingUp,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

export interface TocItem {
  id: string;
  title: string;
}

export const ALL_GUIDES = [
  { slug: "photo-requirements", title: "Photo Specifications", icon: Camera, desc: "600x600 px, 50-69% head height, no glasses" },
  { slug: "how-to-apply", title: "How to Apply for DV Lottery", icon: BookOpen, desc: "Step-by-step entry guide & fee rules" },
  { slug: "check-results", title: "Checking Your DV Results", icon: Calendar, desc: "Using Entrant Status Check in May" },
  { slug: "ds-260", title: "DS-260 Immigrant Visa Guide", icon: FileText, desc: "Complete DS-260 filing walkthrough" },
  { slug: "documents", title: "Civil Documents Checklist", icon: CheckCircle2, desc: "Police certificates, translations & records" },
  { slug: "interview", title: "Consular Interview Prep", icon: HelpCircle, desc: "Officer questions & 2NL appointment" },
  { slug: "visa-bulletin", title: "Visa Bulletin & Case Numbers", icon: TrendingUp, desc: "Regional cutoffs: AF, AS, EU, SA" },
  { slug: "scam-warning", title: "Scam Shield & Fraud Defense", icon: ShieldAlert, desc: "Recognizing fake winner emails & phishing" },
];

interface GuideLayoutProps {
  currentSlug: string;
  title: string;
  subtitle: string;
  category: string;
  lastUpdated?: string;
  toc: TocItem[];
  children: React.ReactNode;
}

export function GuideLayout({
  currentSlug,
  title,
  subtitle,
  category,
  lastUpdated = "22 C.F.R. § 42.33 Reference",
  toc,
  children,
}: GuideLayoutProps) {
  const articleUrl = `${SITE_URL}/guides/${currentSlug}`;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${articleUrl}#article`,
        headline: title,
        description: subtitle,
        articleSection: category,
        url: articleUrl,
        image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        inLanguage: "en-US",
        isAccessibleForFree: true,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: {
          "@id": `${SITE_URL}/#organization`,
          "@type": "Organization",
          name: SITE_NAME,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": articleUrl,
        },
      },
      buildBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
        { name: title, path: `/guides/${currentSlug}` },
      ]),
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#475569] mb-6 font-medium">
        <Link href="/" className="hover:text-[#1d4ed8] transition-colors min-h-[32px] inline-flex items-center">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#575e6d] shrink-0" aria-hidden="true" />
        <Link href="/guides" className="hover:text-[#1d4ed8] transition-colors min-h-[32px] inline-flex items-center">
          Guides Hub
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#575e6d] shrink-0" aria-hidden="true" />
        <span className="text-[#0f172a] font-semibold truncate">{title}</span>
      </nav>

      {/* Content + Sticky Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <article className="lg:col-span-8 space-y-8">
          <header className="space-y-3 pb-6 border-b border-[#ddd8ce]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-sm text-[11px] font-mono font-bold bg-[#eff6ff] text-[#1d4ed8] border border-[#bfdbfe]">
                {category}
              </span>
              <span className="text-xs text-[#475569] font-mono">
                Cycle: {lastUpdated}
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] text-[#0f172a] tracking-tight leading-[1.1]">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
              {subtitle}
            </p>
          </header>

          <div className="space-y-8 text-[#334155] leading-relaxed text-sm sm:text-base">
            {children}
          </div>

          <div className="pt-8 mt-10 border-t border-[#ddd8ce]">
            <div className="p-4 sm:p-5 rounded-lg bg-[#f4f2ec] border border-[#ddd8ce] text-xs text-[#334155] space-y-2">
              <p className="font-bold text-[#0f172a] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#059669]" aria-hidden="true" />
                <span>Regulatory Notice &amp; Official Portal</span>
              </p>
              <p className="leading-relaxed">
                Prepared from Title 22 of the Code of Federal Regulations (22 C.F.R. § 42.33) and the Foreign Affairs Manual (9 FAM 502.6). Always verify current instructions on the official U.S. Department of State website:{" "}
                <a
                  href="https://dvprogram.state.gov"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1d4ed8] underline font-semibold inline-flex items-center gap-0.5"
                >
                  <span>dvprogram.state.gov</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
                .
              </p>
            </div>
          </div>
        </article>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {toc.length > 0 && (
            <nav aria-label="On this page" className="p-5 rounded-xl bg-white border border-[#dfdbd0] space-y-3">
              <h2 className="text-xs font-semibold text-[#5c626e]">
                On this page
              </h2>
              <ul className="space-y-1 text-xs sm:text-sm">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-[#334155] hover:text-[#1d4ed8] transition-colors flex items-center min-h-[36px]"
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* High-Contrast Workbench Tools Box */}
          <div className="p-5 rounded-xl bg-[#ede9df]/70 border border-[#dfdbd0] space-y-3">
            <h2 className="text-sm font-semibold text-[#14171d]">
              Photo &amp; vault utilities
            </h2>
            <p className="text-xs text-[#3d434e] leading-relaxed">
              Calibrate your 600×600 px photograph, run the 13-point audit with eyeglasses detection, or save your confirmation number locally.
            </p>
            <div className="space-y-2 pt-1">
              <Link
                href="/crop"
                className="w-full min-h-[44px] px-3 rounded-md bg-[#1b43a8] hover:bg-[#16368a] text-white font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Open crop studio</span>
              </Link>
              <Link
                href="/checker"
                className="w-full min-h-[44px] px-3 rounded-md bg-white text-[#14171d] hover:bg-[#f6f3ec] border border-[#848a94] font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0d5d43]" strokeWidth={1.5} aria-hidden="true" />
                <span>13-point photo audit</span>
              </Link>
              <Link
                href="/vault"
                className="w-full min-h-[44px] px-3 rounded-md bg-white text-[#14171d] hover:bg-[#f6f3ec] border border-[#848a94] font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#1b43a8]" strokeWidth={1.5} aria-hidden="true" />
                <span>Confirmation vault</span>
              </Link>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#dfdbd0] space-y-3">
            <h2 className="text-xs font-semibold text-[#5c626e]">
              All 8 applicant guides
            </h2>
            <div className="space-y-1">
              {ALL_GUIDES.map((g) => {
                const isCurrent = g.slug === currentSlug;
                const Icon = g.icon;
                return (
                  <Link
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex items-center gap-2.5 px-3 min-h-[40px] rounded-md text-xs font-medium transition-colors ${
                      isCurrent
                        ? "bg-[#eff6ff] text-[#1d4ed8] font-bold border border-[#bfdbfe]"
                        : "text-[#334155] hover:bg-[#f4f2ec] hover:text-[#0f172a]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{g.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
