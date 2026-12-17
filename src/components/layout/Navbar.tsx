"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Photo Lab" },
  { href: "/crop", label: "Crop Studio" },
  { href: "/checker", label: "12-Point Audit" },
  { href: "/eligibility", label: "Eligibility" },
  { href: "/checklist", label: "Checklist" },
  { href: "/vault", label: "Vault" },
  { href: "/guides", label: "Guides" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fcfbf9] border-b border-[#ddd8ce]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[64px] py-2 gap-3">
          {/* Brand Mark */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group min-h-[44px]"
          >
            <div className="relative w-9 h-9 rounded-md overflow-hidden border border-[#ddd8ce] bg-[#0f172a] flex items-center justify-center shrink-0">
              <Image
                src="/icon-192.png"
                alt="DVPhotoCheck emblem"
                width={36}
                height={36}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-sans font-bold text-base tracking-tight text-[#0f172a] leading-none whitespace-nowrap">
                  DVPhotoCheck
                </span>
                <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-sm bg-[#f4f2ec] text-[#334155] border border-[#ddd8ce] leading-none whitespace-nowrap">
                  DV-2026
                </span>
              </div>
              <span className="text-[11px] text-[#575e6d] leading-none mt-1 hidden xl:block whitespace-nowrap">
                U.S. Diversity Visa Photo Bureau
              </span>
            </div>
          </Link>

          {/* Desktop Navigation: Single-line, zero clipping at 1280px */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 min-w-0">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3 py-2 rounded-md text-[13px] font-semibold whitespace-nowrap transition-colors min-h-[40px] inline-flex items-center ${
                    active
                      ? "bg-[#0f172a] text-white"
                      : "text-[#334155] hover:text-[#1d4ed8] hover:bg-[#f4f2ec]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Local-only guarantee + Mobile Menu button */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0] whitespace-nowrap"
              title="All image processing runs inside browser memory with zero remote uploads."
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" aria-hidden="true" />
              <span>0 B Uploaded</span>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="lg:hidden inline-flex items-center justify-center gap-2 px-3.5 min-h-[44px] min-w-[44px] rounded-md border border-[#7c8594] bg-white text-[#0f172a] hover:bg-[#f4f2ec] text-xs font-semibold transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#ddd8ce] bg-[#fcfbf9] px-4 py-4"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 min-h-[44px] rounded-md text-sm font-semibold border transition-colors ${
                    active
                      ? "bg-[#0f172a] text-white border-[#0f172a]"
                      : "bg-white text-[#0f172a] border-[#ddd8ce] hover:border-[#7c8594] hover:bg-[#f4f2ec]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {active ? "Active" : "Open"}
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="max-w-7xl mx-auto mt-3 pt-3 border-t border-[#ddd8ce] flex items-center gap-2 text-xs font-mono text-[#065f46]">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Client-side only: photos never leave your device.</span>
          </div>
        </nav>
      )}
    </header>
  );
}
