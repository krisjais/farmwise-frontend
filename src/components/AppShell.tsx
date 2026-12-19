"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sprout,
  Scale,
  Calculator,
  Tractor,
  CalendarCheck,
  ShieldCheck,
  Activity,
  Wrench,
  Globe,
  LogIn,
  LogOut,
  ChevronDown,
  LayoutGrid,
  Search,
  Bell,
  Menu,
  X,
  Settings,
  UserPlus,
  FlaskConical,
  ShoppingBag,
} from "lucide-react";
import { useFarmWise } from "./FarmWiseProvider";
import { FarmWisePet } from "./FarmWisePet";
import type { LocaleCode } from "@/domain";
import { rentalText } from "@/lib/rentalText";
import type { DeliveryUpdate } from "@/lib/tracking";

const DEMO_ACCOUNTS: Array<{
  id: "u_meera" | "u_suresh" | "u_kiran" | "u_bidkin_owner" | "u_reviewer" | "u_admin";
  label: string;
  role: string;
  initials: string;
}> = [
  { id: "u_meera", label: "Meera Jadhav", role: "Farmer (2 acres)", initials: "MJ" },
  { id: "u_suresh", label: "Suresh Patil", role: "Equipment Owner", initials: "SP" },
  { id: "u_kiran", label: "Kiran Shinde", role: "Competing Renter", initials: "KS" },
  { id: "u_bidkin_owner", label: "Ramesh Pawar", role: "Bidkin Equipment Owner", initials: "RP" },
  { id: "u_reviewer", label: "Dr. Kulkarni", role: "Local Reviewer", initials: "DK" },
  { id: "u_admin", label: "Anjali Deshmukh", role: "Administrator", initials: "AD" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, locale, setLocale, demoLogin, logout, t } = useFarmWise();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [demoLoginError, setDemoLoginError] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [deliveryUpdates, setDeliveryUpdates] = useState<{ userId: string; updates: DeliveryUpdate[] } | null>(null);
  const updates = deliveryUpdates?.userId === user?.id ? deliveryUpdates?.updates ?? [] : [];
  const tr = rentalText(locale);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const isAdmin = Boolean(user?.roles.includes("admin"));
  const isOwner = Boolean(user?.roles.includes("owner"));
  const isReviewer = Boolean(user?.roles.includes("reviewer") || isAdmin);

  useEffect(() => {
    if (!user?.id) return;
    const userId = user.id;
    const controller = new AbortController();
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      void fetch("/api/v1/delivery-notifications", { credentials: "include", signal: controller.signal })
        .then((response) => response.ok ? response.json() : null).then((body) => {
          if (body && !controller.signal.aborted) setDeliveryUpdates({ userId, updates: body.updates });
        }).catch(() => {});
    };
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [user?.id]);

  const navItems = useMemo(() => {
    const items: Array<{ href: string; label: string; icon: typeof LayoutGrid; badge?: number }> = [
      { href: "/dashboard", label: locale === "en-IN" ? "Dashboard" : t.navHome, icon: LayoutGrid },
      { href: "/farm", label: t.navFarm, icon: Sprout },
      { href: "/soil-centres", label: locale === "hi-IN" ? "मिट्टी प्रयोगशाला" : locale === "mr-IN" ? "माती तपासणी केंद्रे" : "Soil Testing Labs", icon: FlaskConical },
      { href: "/compare", label: t.navCompare, icon: Scale },
      { href: "/budget", label: t.navBudget, icon: Calculator },
      { href: "/rentals", label: t.navRentals, icon: Tractor, badge: 3 },
      { href: "/marketplace", label: locale === "hi-IN" ? "खरीदें और बेचें" : locale === "mr-IN" ? "खरेदी व विक्री" : "Buy & Sell", icon: ShoppingBag },
      { href: "/bookings", label: t.navBookings, icon: CalendarCheck },
    ];
    if (isOwner) items.push({ href: "/owner", label: t.navOwner, icon: Wrench });
    if (isReviewer) items.push({ href: "/review", label: t.navReview, icon: ShieldCheck, badge: 1 });
    if (isAdmin) items.push({ href: "/admin", label: t.navAdmin, icon: Activity });
    return items;
  }, [isAdmin, isOwner, isReviewer, locale, t]);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return navItems.slice(0, 6);
    return navItems.filter(
      (item) => item.label.toLowerCase().includes(q) || item.href.toLowerCase().includes(q)
    );
  }, [navItems, searchQuery]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = mobileNavOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setAccountMenuOpen(false);
        setNotifOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const accountName = user ? user.name.split(" (")[0] : t.signIn;
  const matchedDemo = DEMO_ACCOUNTS.find((a) => a.id === user?.id);
  const accountInitials = matchedDemo?.initials ?? (user ? accountName.slice(0, 2).toUpperCase() : "FW");
  const additionalRoles = [isOwner && "Equipment owner", isReviewer && "Local reviewer"].filter(Boolean).join(" · ");
  const accountRoleLabel = isAdmin ? "Administrator" : user ? additionalRoles || "Farm user" : "Guest";

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between py-6">
      <div className="space-y-8">
        {/* Clean Brand Header matching Taskify style */}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 px-6 py-1"
        >
          <img
            src="/images/farmwise-logo.png"
            alt="FarmWise logo"
            width={28}
            height={28}
            className="w-7 h-7 object-contain shrink-0"
          />
          <span className="text-[21px] font-bold tracking-tight text-[#062756]">
            FarmWise
          </span>
        </Link>

        {/* Minimal Navigation List with Light-Green Active Highlight */}
        <nav className="space-y-1.5 px-3" aria-label="Primary navigation">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`relative h-11 px-3.5 rounded-xl flex items-center justify-between text-[14px] transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-[#E2F4CE] to-[#EFFAE4] text-[#062756] font-semibold shadow-[inset_0_0_0_1px_rgba(87,184,9,0.28)]"
                    : "text-[#5C728A] font-medium hover:bg-[#F1FAE8] hover:text-[#062756]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[5px] h-7 rounded-r-full bg-[#57B809] transition-all duration-200"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors duration-200 ${
                      active ? "text-[#4EA808]" : "text-[#7A8FA3]"
                    }`}
                    strokeWidth={active ? 2.1 : 1.75}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors ${
                      active ? "bg-[#57B809] text-white" : "bg-[#007A6E] text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Minimal Bottom Support & Settings Links */}
      <div className="px-6 pt-4 space-y-2.5">
        <div className="flex items-center gap-3 h-9 text-[14px] text-[#64748B] hover:text-[#062756]">
          <Globe className="w-[18px] h-[18px] text-[#8A9BB0] shrink-0" strokeWidth={1.75} />
          <select
            id="sidebar-locale"
            aria-label="Language"
            value={locale}
            onChange={(e) => setLocale(e.target.value as LocaleCode)}
            className="bg-transparent text-[14px] font-medium text-[#64748B] hover:text-[#062756] focus:outline-none cursor-pointer w-full"
          >
            <option value="en-IN">English</option>
            <option value="hi-IN">हिन्दी</option>
            <option value="mr-IN">मराठी</option>
          </select>
        </div>

        <Link
          href="/login"
          onClick={onNavigate}
          className="w-full flex items-center gap-3 h-9 text-[14px] font-medium text-[#5C728A] hover:text-[#062756] transition-colors"
        >
          <LogIn className="w-[18px] h-[18px] text-[#007A6E] shrink-0" strokeWidth={1.75} />
          <span>{user ? "Login / Switch user" : "Login / Sign up"}</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setAccountMenuOpen((o) => !o);
            onNavigate?.();
          }}
          className="w-full flex items-center gap-3 h-9 text-[14px] font-medium text-[#5C728A] hover:text-[#062756] transition-colors cursor-pointer"
        >
          <Settings className="w-[18px] h-[18px] text-[#8A9BB0] shrink-0" strokeWidth={1.75} />
          <span>Demo Roles</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F8F6]">
      {/* Desktop Clean White Sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 bg-white border-r border-[#E6EFEA] sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Smooth Animated Mobile Drawer (hidden from layout box when closed so it never causes overflow) */}
      <div
        aria-hidden={!mobileNavOpen}
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileNavOpen ? "opacity-100 pointer-events-auto visible" : "opacity-0 pointer-events-none invisible"
        }`}
      >
        <div
          className="fixed inset-0 bg-[#062756]/30 backdrop-blur-xs"
          onClick={() => setMobileNavOpen(false)}
        />
        <aside
          className={`relative z-10 w-[268px] max-w-[85vw] bg-white h-full border-r border-[#E6EFEA] shadow-2xl overflow-y-auto transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileNavOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
            className="absolute top-5 right-3 w-8 h-8 rounded-lg flex items-center justify-center text-[#5C728A] hover:bg-[#F1F8F4] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          {renderSidebarContent(() => setMobileNavOpen(false))}
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E6EFEA] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-md relative">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden h-9 w-9 rounded-lg bg-[#F4F8F6] border border-[#D4E4DC] flex items-center justify-center text-[#062756] shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#5C728A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search anything..."
                aria-label="Search navigation"
                className="w-full h-9 pl-9 pr-12 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] text-[13px] text-[#062756] placeholder:text-[#5C728A] focus:bg-white focus:border-[#007A6E] focus:outline-none"
              />
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white border border-[#DCE7E1] text-[11px] font-medium text-[#5C728A] absolute right-2 top-1/2 -translate-y-1/2">
                ⌘K
              </span>

              {searchOpen && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl bg-white border border-[#DCE7E1] shadow-lg p-1.5 z-40">
                  {filteredSearch.length > 0 ? (
                    filteredSearch.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery("");
                            router.push(item.href);
                          }}
                          className="w-full px-3 py-2 rounded-lg flex items-center justify-between text-[13px] text-[#334E68] hover:bg-[#E6F7EB] hover:text-[#062756] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 font-medium">
                            <Icon className="w-4 h-4 text-[#007A6E]" strokeWidth={1.75} />
                            {item.label}
                          </span>
                          <span className="text-[11px] text-[#5C728A]">{item.href}</span>
                        </button>
                      );
                    })
                  ) : (
                    <p className="px-3 py-2 text-[12px] text-[#5C728A]">No matching section.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Login/Signup + Notification Bell + User Profile Pill */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!user && (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="h-9 px-3.5 rounded-lg border border-[#DCE7E1] bg-white hover:bg-[#F4F8F6] text-[13px] font-semibold text-[#062756] inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#007A6E]" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/login?mode=signup"
                  className="h-9 px-3.5 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}

            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setAccountMenuOpen(false);
                }}
                className="relative h-9 w-9 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] flex items-center justify-center text-[#062756] hover:bg-[#E6F7EB] hover:text-[#007A6E] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" strokeWidth={1.75} />
                {updates.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#57B809] ring-2 ring-white" />}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 max-h-[65vh] overflow-y-auto rounded-xl bg-white border border-[#DCE7E1] shadow-lg p-3 z-[1100] space-y-2">
                  {updates.length > 0 && <p className="text-[12px] font-bold text-[#062756]">{tr("timeline")}</p>}
                  {updates.slice(0, 5).map((update, index) => <Link key={`${update.bookingId}-${update.leg}-${update.at}-${index}`}
                    href={update.canOpenTracking ? `/bookings/${update.bookingId}/track?leg=${update.leg}` : "/bookings"} onClick={() => setNotifOpen(false)}
                    className="block rounded-lg bg-[#F4F8F6] p-2.5 text-xs text-[#334E68] hover:bg-[#E6F7EB]">
                    <span className="block font-semibold">{update.equipment} · {tr(update.leg)}</span>
                    {tr(update.status)} · {new Date(update.at).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" })}
                  </Link>)}
                  <p className="text-[12px] font-bold text-[#062756]">Quick shortcuts</p>
                  <Link
                    href="/bookings"
                    onClick={() => setNotifOpen(false)}
                    className="block rounded-lg bg-[#F4F8F6] hover:bg-[#E6F7EB] p-2.5 text-[12px] text-[#334E68] transition-colors"
                  >
                    <span className="font-semibold text-[#062756] block">Rental Bookings</span>
                    Check confirmations &amp; handover status
                  </Link>
                  {isReviewer && (
                    <Link
                      href="/review"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg bg-[#F4F8F6] hover:bg-[#E6F7EB] p-2.5 text-[12px] text-[#334E68] transition-colors"
                    >
                      <span className="font-semibold text-[#062756] block">Moderation Queue</span>
                      Inspect held listings &amp; supplier quotes
                    </Link>
                  )}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setNotifOpen(false)}
                      className="block rounded-lg bg-[#F4F8F6] hover:bg-[#E6F7EB] p-2.5 text-[12px] text-[#334E68] transition-colors"
                    >
                      <span className="font-semibold text-[#062756] block">Admin Overview</span>
                      View live API, DB &amp; worker telemetry
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Profile Switcher Pill */}
            <div className="relative">
              <button
                type="button"
                aria-label={accountName}
                aria-expanded={accountMenuOpen}
                onClick={() => {
                  setAccountMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="h-9 pl-1.5 pr-3 rounded-lg bg-[#F4F8F6] border border-[#DCE7E1] flex items-center gap-2 hover:bg-[#E6F7EB] transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded-md bg-[#062756] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {accountInitials}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-[12px] font-semibold text-[#062756] max-w-[130px] truncate">
                    {accountName}
                  </span>
                  <span className="block text-[10px] text-[#007A6E] font-medium max-w-[130px] truncate">
                    {accountRoleLabel}
                  </span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5C728A] shrink-0" strokeWidth={1.75} />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-[#DCE7E1] shadow-lg p-2 z-50">
                  <div className="p-1.5 space-y-1 border-b border-[#DCE7E1] mb-1">
                    <Link
                      href="/login"
                      onClick={() => setAccountMenuOpen(false)}
                      className="w-full h-9 px-3 rounded-lg bg-[#007A6E] hover:bg-[#006157] text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign in / Create account</span>
                    </Link>
                    <Link
                      href="/login?portal=admin"
                      onClick={() => setAccountMenuOpen(false)}
                      className="w-full h-8 px-3 rounded-lg bg-[#E6ECF5] hover:bg-[#DCE5F2] text-[#062756] text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#007A6E]" />
                      <span>Admin login portal</span>
                    </Link>
                  </div>
                  <div className="px-3 py-1.5 border-b border-[#DCE7E1]">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#007A6E]">
                      Demo accounts
                    </p>
                  </div>
                  {demoLoginError && (
                    <p role="alert" className="mx-2 mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] leading-relaxed text-amber-900">
                      {demoLoginError}
                    </p>
                  )}
                  <div className="py-1 space-y-0.5">
                    {DEMO_ACCOUNTS.map((acc) => {
                      const active = user?.id === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={async () => {
                            setDemoLoginError(null);
                            const session = await demoLogin(acc.id);
                            if (session) {
                              setAccountMenuOpen(false);
                            } else {
                              setDemoLoginError(["u_admin", "u_reviewer"].includes(acc.id)
                                ? "Demo admin and reviewer accounts are disabled on the live site. Use the live admin account for administration."
                                : "Demo access is unavailable. The server may have demo logins disabled or the demo accounts may not be seeded.");
                            }
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
                            active
                              ? "bg-[#E6F7EB] text-[#062756] font-semibold"
                              : "hover:bg-[#F4F8F6] text-[#062756]"
                          }`}
                        >
                          <span>{acc.label}</span>
                          <span className="text-[11px] text-[#007A6E] font-medium">{active ? accountRoleLabel : acc.role}</span>
                        </button>
                      );
                    })}
                  </div>
                  {(isOwner || isReviewer) && (
                    <div className="mt-1 flex items-center justify-between border-t border-[#DCE7E1] px-1 pt-1.5">
                      {isOwner && (
                        <Link href="/owner" onClick={() => setAccountMenuOpen(false)} className="px-2 py-1.5 text-[12px] font-semibold text-[#007A6E] hover:underline">
                          Owner workspace
                        </Link>
                      )}
                      {isReviewer && (
                        <Link href="/review" onClick={() => setAccountMenuOpen(false)} className="px-2 py-1.5 text-[12px] font-semibold text-[#007A6E] hover:underline">
                          Reviewer queue
                        </Link>
                      )}
                    </div>
                  )}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      aria-current={pathname === "/admin" ? "page" : undefined}
                      onClick={() => setAccountMenuOpen(false)}
                      className="w-full min-h-9 px-3 rounded-lg text-[13px] font-semibold text-[#062756] hover:bg-[#E6F7EB] flex items-center gap-2 transition-colors"
                    >
                      <Activity className="w-4 h-4 text-[#007A6E]" strokeWidth={1.75} />
                      <span>{t.navAdmin}</span>
                    </Link>
                  )}
                  {user && (
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        setAccountMenuOpen(false);
                      }}
                      className="w-full mt-1 px-3 py-2 rounded-lg text-left text-[13px] text-[#DC2626] hover:bg-[#FEF2F2] flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.75} />
                      <span>{t.signOut} &amp; clear local draft</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1380px] w-full mx-auto">{children}</main>

        {/* Footer */}
        <footer className="px-4 sm:px-6 py-4 border-t border-[#E6EFEA] bg-white text-[12px] text-[#5C728A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <p>{t.brandTagline}</p>
          <p className="font-medium text-[#062756]">FarmWise Pilot · Chhatrapati Sambhajinagar, Maharashtra</p>
        </footer>
      </div>

      {/* Floating Interactive Farm AI Pet */}
      {pathname !== "/rentals" && !pathname.endsWith("/track") && <FarmWisePet />}
    </div>
  );
}
