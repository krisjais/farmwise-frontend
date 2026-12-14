"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sprout,
  Scale,
  Calculator,
  Tractor,
  CalendarCheck,
  ShieldCheck,
  Wrench,
  Globe,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useFarmWise } from "./FarmWiseProvider";
import type { LocaleCode } from "@/domain";

const DEMO_ACCOUNTS: Array<{
  id: "u_meera" | "u_suresh" | "u_kiran" | "u_reviewer" | "u_admin";
  label: string;
  role: string;
}> = [
  { id: "u_meera", label: "Meera Jadhav", role: "Farmer (2 acres)" },
  { id: "u_suresh", label: "Suresh Patil", role: "Equipment Owner" },
  { id: "u_kiran", label: "Kiran Shinde", role: "Competing Renter" },
  { id: "u_reviewer", label: "Dr. Kulkarni", role: "Local Reviewer" },
  { id: "u_admin", label: "Anjali Deshmukh", role: "Administrator" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, locale, setLocale, demoLogin, logout, t } = useFarmWise();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const navItems = [
    { href: "/farm", label: t.navFarm, icon: Sprout },
    { href: "/compare", label: t.navCompare, icon: Scale },
    { href: "/budget", label: t.navBudget, icon: Calculator },
    { href: "/rentals", label: t.navRentals, icon: Tractor },
    { href: "/bookings", label: t.navBookings, icon: CalendarCheck },
  ];

  const isOwner = user?.roles.includes("owner") || user?.roles.includes("admin");
  const isReviewer = user?.roles.includes("reviewer") || user?.roles.includes("admin");

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F1] text-[#10263B]">
      {/* Masthead */}
      <header className="sticky top-0 z-30 bg-[#F8F7F1]/95 backdrop-blur-sm border-b border-[#10263B]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="FarmWise home">
              <img
                src="/images/farmwise-logo.png"
                alt="FarmWise logo"
                width={32}
                height={32}
                className="w-8 h-8 object-contain"
              />
              <span className="font-serif-editorial text-[19px] font-medium tracking-tight text-[#10263B]">
                FarmWise
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
              {navItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`h-9 px-3 rounded-[8px] flex items-center gap-2 text-[15px] font-medium transition-colors ${
                      active
                        ? "bg-[#E5EFE7] text-[#00665C]"
                        : "text-[#3D5265] hover:bg-[#EFECE3] hover:text-[#10263B]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {isOwner && (
                <Link
                  href="/owner"
                  className={`h-9 px-3 rounded-[8px] flex items-center gap-2 text-[15px] font-medium transition-colors ${
                    pathname === "/owner"
                      ? "bg-[#E5EFE7] text-[#00665C]"
                      : "text-[#3D5265] hover:bg-[#EFECE3] hover:text-[#10263B]"
                  }`}
                >
                  <Wrench className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{t.navOwner}</span>
                </Link>
              )}

              {isReviewer && (
                <Link
                  href="/review"
                  className={`h-9 px-3 rounded-[8px] flex items-center gap-2 text-[15px] font-medium transition-colors ${
                    pathname === "/review"
                      ? "bg-[#E5EFE7] text-[#00665C]"
                      : "text-[#3D5265] hover:bg-[#EFECE3] hover:text-[#10263B]"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{t.navReview}</span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Selector */}
            <div className="relative flex items-center">
              <Globe className="w-4 h-4 text-[#5C6F82] pointer-events-none absolute left-2.5" strokeWidth={1.5} />
              <select
                aria-label="Language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as LocaleCode)}
                className="h-9 pl-8 pr-3 rounded-[8px] bg-[#FFFFFF] border border-[#10263B]/15 text-[14px] font-medium text-[#10263B] cursor-pointer hover:border-[#10263B]/30 transition-colors"
              >
                <option value="en-IN">English</option>
                <option value="hi-IN">हिन्दी</option>
                <option value="mr-IN">मराठी</option>
              </select>
            </div>

            {/* Account / Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="h-9 px-3 rounded-[8px] bg-[#FFFFFF] border border-[#10263B]/15 text-[14px] font-medium text-[#10263B] flex items-center gap-2 hover:bg-[#EFECE3] transition-colors"
              >
                <User className="w-4 h-4 text-[#00665C]" strokeWidth={1.5} />
                <span className="max-w-[120px] truncate">{user ? user.name.split(" (")[0] : t.signIn}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5C6F82]" strokeWidth={1.5} />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-[12px] bg-[#FFFFFF] border border-[#10263B]/15 shadow-lg p-2 z-50">
                  <div className="px-3 py-2 border-b border-[#10263B]/10">
                    <p className="text-[12px] text-[#5C6F82]">Isolated demo mode accounts</p>
                  </div>
                  <div className="py-1 space-y-0.5">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const active = user?.id === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={async () => {
                            await demoLogin(acc.id);
                            setAccountMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-[8px] flex items-center justify-between text-[14px] transition-colors ${
                            active ? "bg-[#E5EFE7] text-[#00665C] font-medium" : "hover:bg-[#EFECE3] text-[#10263B]"
                          }`}
                        >
                          <span>{acc.label}</span>
                          <span className="text-[12px] text-[#5C6F82]">{acc.role}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="pt-1 mt-1 border-t border-[#10263B]/10 flex items-center justify-between px-1">
                    <Link
                      href="/owner"
                      onClick={() => setAccountMenuOpen(false)}
                      className="text-[13px] text-[#00665C] px-2 py-1.5 hover:underline"
                    >
                      Owner workspace
                    </Link>
                    <Link
                      href="/review"
                      onClick={() => setAccountMenuOpen(false)}
                      className="text-[13px] text-[#00665C] px-2 py-1.5 hover:underline"
                    >
                      Reviewer queue
                    </Link>
                  </div>
                  {user && (
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full mt-1 px-3 py-2 rounded-[8px] text-left text-[14px] text-[#B91C1C] hover:bg-[#FEF2F2] flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      <span>{t.signOut} &amp; clear local draft</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">{children}</main>

      {/* Mobile Bottom Navigation (44px+ touch targets) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF] border-t border-[#10263B]/12 px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`min-h-[44px] min-w-[56px] px-2 rounded-[8px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? "text-[#00665C] bg-[#E5EFE7]" : "text-[#5C6F82]"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={1.5} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
