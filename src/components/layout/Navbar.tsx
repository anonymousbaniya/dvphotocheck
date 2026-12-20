"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

const NAV_LINKS = [
  { href: "/", label: "Photo Lab" },
  { href: "/crop", label: "Crop Studio" },
  { href: "/checker", label: "Audit" },
  { href: "/eligibility", label: "Eligibility" },
  { href: "/checklist", label: "Checklist" },
  { href: "/vault", label: "Vault" },
  { href: "/guides", label: "Guides" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#f6f3ec] border-b border-[#dfdbd0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 min-h-[44px]"
          >
            <BrandMark size={28} />
            <span className="font-sans font-semibold text-base tracking-[-0.01em] text-[#14171d] whitespace-nowrap">
              DVPhotoCheck
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 min-w-0">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-3 h-9 rounded-md text-sm font-medium whitespace-nowrap transition-colors ease-optical duration-150 inline-flex items-center ${
                    active
                      ? "bg-[#ede9df] text-[#14171d]"
                      : "text-[#3d434e] hover:text-[#14171d] hover:bg-[#ede9df]/60"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-3 right-3 h-[2px] bg-[#1b43a8] rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/checker"
              className="hidden sm:inline-flex items-center justify-center px-4 h-9 rounded-md bg-[#14171d] hover:bg-[#1b43a8] text-[#f6f3ec] text-sm font-medium whitespace-nowrap transition-colors ease-optical duration-150"
            >
              Check photo
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-primary-nav"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="lg:hidden inline-flex items-center justify-center gap-2 px-3 min-h-[44px] min-w-[44px] rounded-md border border-[#848a94] bg-white text-[#14171d] hover:bg-[#ede9df] text-sm font-medium transition-colors ease-optical duration-150"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#dfdbd0] bg-[#f6f3ec] px-4 py-4"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-4 min-h-[44px] rounded-md text-sm font-medium border transition-colors ease-optical duration-150 ${
                    active
                      ? "bg-[#14171d] text-[#f6f3ec] border-[#14171d]"
                      : "bg-white text-[#14171d] border-[#dfdbd0] hover:border-[#848a94] hover:bg-[#ede9df]/60"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="text-xs opacity-75">Current</span>
                  )}
                </Link>
              );
            })}
          </div>
          <div className="max-w-7xl mx-auto mt-3 pt-3 border-t border-[#dfdbd0] flex items-center justify-between gap-2 text-xs text-[#3d434e]">
            <span>All processing runs locally inside your browser</span>
            <Link
              href="/checker"
              onClick={() => setMobileMenuOpen(false)}
              className="font-medium text-[#1b43a8] hover:underline whitespace-nowrap"
            >
              Check photo
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
