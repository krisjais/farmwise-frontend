"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Sprout,
  Tractor,
  AlertCircle,
} from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import type { LocaleCode } from "@/domain";

function IsometricFarmEcosystem() {
  return (
    <svg
      viewBox="0 0 640 480"
      className="w-full h-auto max-w-[560px] mx-auto select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="isoWhiteTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F2F8F5" />
        </linearGradient>
        <linearGradient id="isoScreen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6F3EE" />
        </linearGradient>
        <linearGradient id="isoTeal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#009E8E" />
          <stop offset="100%" stopColor="#007A6E" />
        </linearGradient>
        <linearGradient id="isoLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#77D426" />
          <stop offset="100%" stopColor="#57B809" />
        </linearGradient>
        <filter id="isoSoftShadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#062756" floodOpacity="0.10" />
        </filter>
      </defs>

      {/* Subtle Isometric Architectural Floor Grid */}
      <g stroke="#062756" strokeOpacity="0.06" strokeWidth="1">
        <line x1="80" y1="130" x2="540" y2="360" />
        <line x1="160" y1="80" x2="600" y2="300" />
        <line x1="40" y1="220" x2="460" y2="430" />
        <line x1="80" y1="350" x2="540" y2="120" />
        <line x1="160" y1="410" x2="600" y2="190" />
        <line x1="40" y1="260" x2="460" y2="50" />
      </g>

      {/* Isometric Circuit Connection Tracks */}
      <g fill="none" stroke="#B9D4CA" strokeWidth="2" strokeLinecap="round">
        <path d="M 155 190 L 210 218 L 250 238" />
        <path d="M 170 335 L 235 302 L 265 288" />
        <path d="M 465 188 L 415 213 L 385 228" />
        <path d="M 455 322 L 402 295 L 372 280" />
      </g>

      {/* Animated Traveling Signal Pulses in Teal & Leaf Green */}
      <g fill="none" strokeWidth="2.5" strokeLinecap="round" className="fw-signal-flow">
        <path d="M 155 190 L 210 218 L 250 238" stroke="#57B809" />
        <path d="M 170 335 L 235 302 L 265 288" stroke="#007A6E" />
        <path d="M 465 188 L 415 213 L 385 228" stroke="#062756" />
        <path d="M 455 322 L 402 295 L 372 280" stroke="#57B809" />
      </g>

      {/* TOP-LEFT NODE: Soil pH & Crop Plot Pad */}
      <g filter="url(#isoSoftShadow)">
        <polygon points="75,165 135,135 195,165 135,195" fill="url(#isoWhiteTop)" stroke="#D5E5DF" />
        <polygon points="75,165 135,195 135,209 75,179" fill="#E3EFEA" />
        <polygon points="195,165 135,195 135,209 195,179" fill="#CFE1DA" />
        {/* Soil Gauge Ring + Mini Green Furrow */}
        <ellipse cx="135" cy="162" rx="22" ry="11" fill="#E5F6D3" stroke="#57B809" strokeWidth="2.5" />
        <path d="M 135 162 L 152 156 A 22 11 0 0 1 142 172 Z" fill="#007A6E" />
        <path d="M 118 167 Q 132 158 148 163" fill="none" stroke="#062756" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* BOTTOM-LEFT NODE: Weather & Monsoon Cloud Telemetry */}
      <g filter="url(#isoSoftShadow)">
        <polygon points="90,340 150,310 210,340 150,370" fill="url(#isoWhiteTop)" stroke="#D5E5DF" />
        <polygon points="90,340 150,370 150,384 90,354" fill="#E3EFEA" />
        <polygon points="210,340 150,370 150,384 210,354" fill="#CFE1DA" />
        {/* Floating Cloud + Raindrop */}
        <g className="fw-float-slow">
          <ellipse cx="150" cy="316" rx="24" ry="14" fill="#FFFFFF" stroke="#CBE0D8" strokeWidth="1.5" />
          <circle cx="138" cy="312" r="10" fill="#FFFFFF" />
          <circle cx="154" cy="307" r="12" fill="#FFFFFF" />
          <circle cx="164" cy="315" r="8" fill="#FFFFFF" />
          <path d="M 145 330 L 142 338 M 153 330 L 150 338 M 161 330 L 158 338" stroke="#007A6E" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      {/* TOP-RIGHT NODE: Mandi & Grain Silo Data Towers */}
      <g filter="url(#isoSoftShadow)">
        {/* Back Silo Tower */}
        <polygon points="445,126 475,111 505,126 475,141" fill="#FFFFFF" stroke="#D5E5DF" />
        <polygon points="445,126 475,141 475,195 445,180" fill="#EDF5F2" />
        <polygon points="505,126 475,141 475,195 505,180" fill="#D4E4DD" />
        {/* Front Silo Tower */}
        <polygon points="480,144 510,129 540,144 510,159" fill="#FFFFFF" stroke="#D5E5DF" />
        <polygon points="480,144 510,159 510,213 480,198" fill="#FFFFFF" />
        <polygon points="540,144 510,159 510,213 540,198" fill="#DCE9E4" />
        {/* Status Indicator Bars on Silo */}
        <line x1="487" y1="164" x2="503" y2="172" stroke="#062756" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="487" y1="173" x2="503" y2="181" stroke="#007A6E" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="487" y1="182" x2="503" y2="190" stroke="#57B809" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* BOTTOM-RIGHT NODE: Irrigation Pump & Equipment Dock */}
      <g filter="url(#isoSoftShadow)">
        <polygon points="415,312 455,292 495,312 455,332" fill="#FFFFFF" stroke="#D5E5DF" />
        <polygon points="415,312 455,332 455,374 415,354" fill="#FFFFFF" />
        <polygon points="495,312 455,332 455,374 495,354" fill="#D4E4DD" />
        {/* Teal Pump Unit */}
        <polygon points="432,302 455,290 478,302 455,314" fill="url(#isoTeal)" />
        <line x1="464" y1="336" x2="484" y2="326" stroke="#007A6E" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="464" y1="344" x2="484" y2="334" stroke="#57B809" strokeWidth="2.4" strokeLinecap="round" />
        {/* Floating Leaf Green Sensor Beacon */}
        <ellipse cx="535" cy="276" rx="11" ry="5.5" fill="#57B809" />
        <rect x="524" y="258" width="22" height="18" fill="url(#isoLeaf)" rx="2" />
        <ellipse cx="535" cy="258" rx="11" ry="5.5" fill="#86EFAC" />
      </g>

      {/* CENTRAL HUB: Elevated FarmWise Platform + Portal Window + Shield + Terraced Crops */}
      <g filter="url(#isoSoftShadow)">
        {/* Outer Platform Base */}
        <polygon points="195,270 320,208 445,270 320,332" fill="url(#isoWhiteTop)" stroke="#CBE0D8" strokeWidth="1.5" />
        <polygon points="195,270 320,332 320,348 195,286" fill="#DCE9E4" />
        <polygon points="445,270 320,332 320,348 445,286" fill="#C4D8D1" />

        {/* Inner Navy Accent Ring */}
        <polygon points="222,270 320,221 418,270 320,319" fill="#EEF6F3" stroke="#062756" strokeOpacity="0.22" strokeWidth="1.5" />

        {/* 3D Mini Terraced Farm Blocks in Center */}
        <polygon points="266,272 320,245 374,272 320,299" fill="url(#isoLeaf)" />
        <polygon points="266,272 320,299 320,308 266,281" fill="#4EA808" />
        <polygon points="374,272 320,299 320,308 374,281" fill="#3D8705" />
        <path d="M 288 278 Q 315 264 348 268" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 298 286 Q 324 273 356 277" fill="none" stroke="#ECFAD9" strokeWidth="2" strokeLinecap="round" />

        {/* Elevated Glass Portal Window rising from Center */}
        <g className="fw-float-slow">
          {/* Back Window Layer */}
          <polygon points="260,118 395,186 395,256 260,188" fill="#FFFFFF" stroke="#CBE0D8" strokeWidth="1.5" />
          {/* Front Glass Window */}
          <polygon points="246,126 382,194 382,264 246,196" fill="url(#isoScreen)" stroke="#062756" strokeOpacity="0.18" strokeWidth="1.5" />
          {/* Window Top Bar Dots (Navy, Teal, Leaf Green) */}
          <circle cx="258" cy="140" r="3" fill="#062756" />
          <circle cx="268" cy="145" r="3" fill="#007A6E" />
          <circle cx="278" cy="150" r="3" fill="#57B809" />

          {/* Portal Content: Brand Label & Growth Bars */}
          <text
            x="294"
            y="186"
            transform="skewY(26.5)"
            className="fill-[#062756] text-[13px] font-bold tracking-wider"
          >
            FARMWISE
          </text>
          <text
            x="294"
            y="200"
            transform="skewY(26.5)"
            className="fill-[#007A6E] text-[9px] font-semibold tracking-wider"
          >
            FIELD &amp; RENTAL HUB
          </text>
          <g transform="translate(262, 174) skewY(26.5)">
            <rect x="0" y="10" width="6" height="28" rx="2" fill="#062756" />
            <rect x="10" y="0" width="6" height="38" rx="2" fill="#007A6E" />
            <rect x="20" y="5" width="6" height="33" rx="2" fill="#57B809" />
          </g>

          {/* Floating Navy & Leaf Green Security Shield */}
          <path
            d="M 218 188 L 244 176 L 244 212 C 244 228 232 242 218 248 C 204 242 192 228 192 212 L 192 176 Z"
            fill="#FFFFFF"
            stroke="#062756"
            strokeWidth="2"
          />
          <path
            d="M 218 194 L 236 186 L 236 211 C 236 222 228 232 218 237 C 208 232 200 222 200 211 L 200 186 Z"
            fill="#062756"
          />
          <path
            d="M 211 212 L 216 217 L 226 205"
            fill="none"
            stroke="#57B809"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Small Satellite Sensor Cylinders */}
      <g fill="#FFFFFF" stroke="#062756" strokeOpacity="0.2">
        <ellipse cx="98" cy="276" rx="8" ry="4" fill="#DCE9E4" />
        <rect x="90" y="264" width="16" height="12" rx="2" />
        <ellipse cx="98" cy="264" rx="8" ry="4" fill="#007A6E" />

        <ellipse cx="525" cy="342" rx="7" ry="3.5" fill="#DCE9E4" />
        <rect x="518" y="331" width="14" height="11" rx="2" />
        <ellipse cx="525" cy="331" rx="7" ry="3.5" fill="#062756" />
      </g>
    </svg>
  );
}

function LoginPanelContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login, register, demoLogin, locale: currentLocale } = useFarmWise();

  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "login";
  const initialPortal = searchParams.get("portal") === "admin" ? "admin" : "user";
  const rawNext = searchParams.get("next") ?? searchParams.get("returnTo");
  const safeNext = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null;

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [portal, setPortal] = useState<"user" | "admin">(initialPortal);
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [loginContact, setLoginContact] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Sign-up fields
  const [fullName, setFullName] = useState("");
  const [signupContact, setSignupContact] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [roleChoice, setRoleChoice] = useState<"farmer" | "owner">("farmer");
  const [prefLocale, setPrefLocale] = useState<LocaleCode>(currentLocale);
  const [agreedTerms, setAgreedTerms] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("mode") === "signup") setMode("signup");
    if (searchParams.get("portal") === "admin") {
      setMode("login");
      setPortal("admin");
    }
  }, [searchParams]);

  const redirectAfterAuth = (roles: string[]) => {
    if (roles.includes("admin")) {
      router.push(safeNext && safeNext.startsWith("/admin") ? safeNext : "/admin");
    } else if (roles.includes("reviewer")) {
      router.push(safeNext && safeNext.startsWith("/review") ? safeNext : "/review");
    } else if (safeNext) {
      router.push(safeNext);
    } else {
      // Normal farmer login opens My farm
      router.push("/farm");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await login(loginContact, loginPassword);
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setErrorMsg(res.error ?? "Invalid phone/email or password.");
      return;
    }

    if (portal === "admin" && !res.user.roles.includes("admin") && !res.user.roles.includes("reviewer")) {
      setErrorMsg("Signed in, but this account does not have Administrator access. Opening My farm.");
      setTimeout(() => router.push(safeNext ?? "/farm"), 1200);
      return;
    }

    redirectAfterAuth(res.user.roles);
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!agreedTerms) {
      setErrorMsg("Please agree to the FarmWise pilot terms to continue.");
      return;
    }
    if (signupPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (signupPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const res = await register({
      name: fullName,
      contact: signupContact,
      password: signupPassword,
      role: roleChoice,
      locale: prefLocale,
    });
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setErrorMsg(res.error ?? "Could not create your account.");
      return;
    }

    router.push(safeNext ?? (roleChoice === "owner" ? "/owner" : "/farm"));
  };

  return (
    <div className="min-h-screen bg-[#E9F1EE] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-[1060px] w-full space-y-3 fw-enter">
        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#062756] hover:text-[#007A6E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          {user && (
            <span className="text-[12px] font-medium text-[#334E68]">
              Active session: <strong className="text-[#062756]">{user.name.split(" (")[0]}</strong>
            </span>
          )}
        </div>

        <div className="rounded-[24px] bg-white shadow-[0_24px_60px_-20px_rgba(6,39,86,0.20)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#DCE7E1]">
          {/* Left Side: Airy Light 3D Isometric Smart-Farm Canvas */}
          <div className="lg:col-span-7 bg-gradient-to-br from-[#F7FBFA] via-[#EEF6F3] to-[#E4F2EB] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/farmwise-logo.png"
                  alt="FarmWise logo"
                  width={30}
                  height={30}
                  className="w-7 h-7 object-contain"
                />
                <span className="text-[19px] font-bold tracking-tight text-[#062756]">FarmWise</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-white/90 border border-[#DCE7E1] text-[11px] font-semibold text-[#007A6E] shadow-2xs">
                Maharashtra Pilot
              </span>
            </div>

            <div className="my-4">
              <IsometricFarmEcosystem />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C728A]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#062756]">
                <span className="w-2 h-2 rounded-full bg-[#57B809]" />
                Soil Evidence · Crop Budgets · Verified Rentals
              </span>
              <span>Chhatrapati Sambhajinagar</span>
            </div>
          </div>

          {/* Right Side: Minimalist White Auth Panel */}
          <div className="lg:col-span-5 bg-white p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              {/* Top Heading & User/Admin Toggle */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-[28px] font-bold tracking-tight text-[#062756]">
                    {mode === "signup" ? "Sign up" : "Sign in"}
                  </h1>

                  {mode === "login" && (
                    <div className="inline-flex rounded-full bg-[#F4F8F6] p-1 border border-[#DCE7E1]">
                      <button
                        type="button"
                        onClick={() => {
                          setPortal("user");
                          setErrorMsg(null);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          portal === "user" ? "bg-[#E2F4CE] text-[#062756]" : "text-[#5C728A]"
                        }`}
                      >
                        <Sprout className="w-3 h-3 text-[#4EA808]" />
                        User
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPortal("admin");
                          setErrorMsg(null);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          portal === "admin" ? "bg-[#062756] text-white" : "text-[#5C728A]"
                        }`}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        Admin
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-[13px] text-[#5C728A] leading-relaxed">
                  {mode === "signup"
                    ? "Welcome to FarmWise field & rental platform. Register to save your season plans."
                    : portal === "admin"
                      ? "Sign in with administrator credentials to monitor health and moderation queues."
                      : "Welcome back to FarmWise. Enter your phone or email to open your dashboard."}
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] px-3.5 py-2.5 text-[12px] text-[#DC2626] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {mode === "login" ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-contact" className="text-[12px] font-medium text-[#5C728A]">
                        Phone or E-mail
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (portal === "admin") {
                            setLoginContact("admin@farmwise.in");
                            setLoginPassword("Admin@123");
                          } else {
                            setLoginContact("meera@farmwise.in");
                            setLoginPassword("FarmWise@123");
                          }
                        }}
                        className="text-[11px] font-semibold text-[#007A6E] hover:underline cursor-pointer"
                      >
                        Fill demo {portal === "admin" ? "admin" : "farmer"}
                      </button>
                    </div>
                    <input
                      id="login-contact"
                      type="text"
                      required
                      value={loginContact}
                      onChange={(e) => setLoginContact(e.target.value)}
                      placeholder={portal === "admin" ? "admin@farmwise.in" : "meera@farmwise.in or 9876543210"}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#F4F8F6] border border-transparent text-[14px] text-[#062756] placeholder:text-[#8A9BB0] focus:bg-white focus:border-[#007A6E] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="login-password" className="block text-[12px] font-medium text-[#5C728A]">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full h-11 pl-3.5 pr-10 rounded-lg bg-[#F4F8F6] border border-transparent text-[14px] text-[#062756] placeholder:text-[#8A9BB0] focus:bg-white focus:border-[#007A6E] focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 text-[#8A9BB0] hover:text-[#062756] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full h-11 rounded-lg text-white text-[14px] font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                      portal === "admin"
                        ? "bg-[#062756] hover:bg-[#0B3570]"
                        : "bg-[#007A6E] hover:bg-[#006157]"
                    }`}
                  >
                    {submitting ? "Signing in..." : portal === "admin" ? "Sign in as Admin" : "Sign in"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label htmlFor="signup-name" className="block text-[12px] font-medium text-[#5C728A]">
                      Full name
                    </label>
                    <input
                      id="signup-name"
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ramesh Pawar"
                      className="w-full h-10 px-3.5 rounded-lg bg-[#F4F8F6] border border-transparent text-[14px] text-[#062756] placeholder:text-[#8A9BB0] focus:bg-white focus:border-[#007A6E] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="signup-contact" className="block text-[12px] font-medium text-[#5C728A]">
                      E-mail or Phone (10-digit)
                    </label>
                    <input
                      id="signup-contact"
                      type="text"
                      required
                      value={signupContact}
                      onChange={(e) => setSignupContact(e.target.value)}
                      placeholder="ramesh@farmwise.in or 9876543210"
                      className="w-full h-10 px-3.5 rounded-lg bg-[#F4F8F6] border border-transparent text-[14px] text-[#062756] placeholder:text-[#8A9BB0] focus:bg-white focus:border-[#007A6E] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRoleChoice("farmer")}
                      className={`h-10 px-3 rounded-lg border text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        roleChoice === "farmer"
                          ? "bg-[#E2F4CE] border-[#57B809] text-[#062756]"
                          : "bg-[#F4F8F6] border-transparent text-[#5C728A]"
                      }`}
                    >
                      <Sprout className="w-3.5 h-3.5 text-[#4EA808]" />
                      Farmer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoleChoice("owner")}
                      className={`h-10 px-3 rounded-lg border text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        roleChoice === "owner"
                          ? "bg-[#E0F2EF] border-[#007A6E] text-[#062756]"
                          : "bg-[#F4F8F6] border-transparent text-[#5C728A]"
                      }`}
                    >
                      <Tractor className="w-3.5 h-3.5 text-[#007A6E]" />
                      Owner
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label htmlFor="signup-password" className="block text-[12px] font-medium text-[#5C728A]">
                        Password
                      </label>
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-transparent text-[13px] text-[#062756] placeholder:text-[#8A9BB0] focus:bg-white focus:border-[#007A6E] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="signup-confirm" className="block text-[12px] font-medium text-[#5C728A]">
                        Confirm
                      </label>
                      <input
                        id="signup-confirm"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter"
                        className="w-full h-10 px-3 rounded-lg bg-[#F4F8F6] border border-transparent text-[13px] text-[#062756] placeholder:text-[#8A9BB0] focus:bg-white focus:border-[#007A6E] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <label className="inline-flex items-center gap-2 text-[12px] text-[#5C728A] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => setAgreedTerms(e.target.checked)}
                        className="w-4 h-4 rounded accent-[#007A6E]"
                      />
                      <span>I agree to the terms of service</span>
                    </label>
                    <select
                      aria-label="Preferred language"
                      value={prefLocale}
                      onChange={(e) => setPrefLocale(e.target.value as LocaleCode)}
                      className="h-7 px-2 rounded-md bg-[#F4F8F6] text-[11px] font-semibold text-[#062756]"
                    >
                      <option value="en-IN">EN</option>
                      <option value="hi-IN">HI</option>
                      <option value="mr-IN">MR</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 rounded-lg bg-[#57B809] hover:bg-[#4EA808] text-white text-[14px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? "Creating Account..." : "Create Account"}
                  </button>
                </form>
              )}
            </div>

            {/* Bottom Switcher & Quick Demo Row */}
            <div className="space-y-3 pt-2">
              <p className="text-[12px] text-[#5C728A] text-center">
                {mode === "signup" ? (
                  <>
                    Already a member?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setErrorMsg(null);
                      }}
                      className="font-semibold text-[#007A6E] hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </>
                ) : (
                  <>
                    New to FarmWise?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setMode("signup");
                        setErrorMsg(null);
                      }}
                      className="font-semibold text-[#007A6E] hover:underline cursor-pointer"
                    >
                      Create Account
                    </button>
                  </>
                )}
              </p>

              <div className="pt-3 border-t border-[#E6EFEA] flex flex-wrap items-center justify-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A9BB0] mr-1">
                  Quick Demo:
                </span>
                  {[
                    { id: "u_meera" as const, label: "Farmer", dest: safeNext ?? "/farm" },
                    { id: "u_suresh" as const, label: "Owner", dest: safeNext ?? "/owner" },
                    { id: "u_bidkin_owner" as const, label: "Bidkin Owner", dest: "/owner" },
                    { id: "u_admin" as const, label: "Admin", dest: "/admin" },
                  ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={async () => {
                      const session = await demoLogin(d.id);
                      if (!session) {
                        setErrorMsg(d.id === "u_admin"
                          ? "Demo admin sign-in is disabled on the live site. Use the live admin credentials instead."
                          : "Demo access is unavailable. The server may have demo logins disabled or the demo accounts may not be seeded.");
                        return;
                      }
                      router.push(d.dest);
                    }}
                    className="h-6 px-2.5 rounded-full bg-[#F4F8F6] hover:bg-[#E2F4CE] text-[11px] font-semibold text-[#062756] transition-colors cursor-pointer"
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#E9F1EE]" />}>
      <LoginPanelContent />
    </Suspense>
  );
}
