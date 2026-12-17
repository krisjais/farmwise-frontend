"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Globe, LayoutDashboard, LogIn, Menu, X } from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import { FarmWisePet } from "@/components/FarmWisePet";
import type { LocaleCode } from "@/domain";

const PUBLIC_NAV = [
  { href: "/", label: "Home" },
  { href: "/evidence", label: "Field Evidence" },
  { href: "/equipment", label: "Equipment Rentals" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/dashboard", label: "Dashboard" },
];

export function PublicSiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, locale, setLocale } = useFarmWise();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8F6] text-[#062756]">
      {/* Sticky Minimal Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DCE7E1]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/images/farmwise-logo.png"
              alt="FarmWise logo"
              width={28}
              height={28}
              className="w-7 h-7 object-contain shrink-0"
            />
            <span className="text-[19px] font-bold tracking-tight text-[#062756]">FarmWise</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 text-[14px] font-semibold" aria-label="Public navigation">
            {PUBLIC_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    active
                      ? "bg-[#E0F2EF] text-[#007A6E]"
                      : "text-[#334E68] hover:text-[#007A6E] hover:bg-[#F4F8F6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center relative">
              <Globe className="w-3.5 h-3.5 text-[#007A6E] absolute left-2.5 pointer-events-none" />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as LocaleCode)}
                className="h-9 pl-7 pr-2.5 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[12px] font-semibold text-[#062756] cursor-pointer"
              >
                <option value="en-IN">EN</option>
                <option value="hi-IN">हिन्दी</option>
                <option value="mr-IN">मराठी</option>
              </select>
            </div>

            {user ? (
              <Link
                href={user.roles.includes("admin") ? "/admin" : "/dashboard"}
                className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Open Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex h-9 px-3.5 rounded-lg border border-[#DCE7E1] bg-white hover:bg-[#F4F8F6] text-[13px] font-semibold text-[#062756] items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#007A6E]" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="h-9 px-4 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded-lg border border-[#DCE7E1] bg-white flex items-center justify-center text-[#062756]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DCE7E1] bg-white px-4 py-3 space-y-1">
            {PUBLIC_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-[14px] font-semibold ${
                    active ? "bg-[#E0F2EF] text-[#007A6E]" : "text-[#334E68]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Shared Footer */}
      <footer className="border-t border-[#DCE7E1] bg-white py-6 px-4 sm:px-6">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#5C728A]">
          <p className="font-semibold text-[#062756]">
            FarmWise · Field evidence, season budgets &amp; verified community rentals
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/evidence" className="hover:text-[#007A6E]">Field Evidence</Link>
            <Link href="/equipment" className="hover:text-[#007A6E]">Equipment</Link>
            <Link href="/how-it-works" className="hover:text-[#007A6E]">How It Works</Link>
            <Link href="/dashboard" className="hover:text-[#007A6E]">Dashboard</Link>
            <Link href="/login" className="hover:text-[#007A6E]">Sign In</Link>
          </div>
        </div>
      </footer>

      <FarmWisePet />
    </div>
  );
}
