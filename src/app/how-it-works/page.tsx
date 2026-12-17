"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, ShieldCheck, Tractor, UserCheck, Sprout } from "lucide-react";
import { PublicSiteShell } from "@/components/PublicSiteShell";

export default function HowItWorksPage() {
  return (
    <PublicSiteShell>
      {/* Header */}
      <section className="border-b border-[#DCE7E1] bg-gradient-to-br from-white via-[#F4FAF7] to-[#E6F4EC] py-12 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E0F2EF] text-[#007A6E] text-[12px] font-semibold">
            <Compass className="w-3.5 h-3.5" />
            End-to-End Workflow
          </span>
          <h1 className="text-[32px] sm:text-[44px] font-bold tracking-tight text-[#062756] leading-[1.1] max-w-3xl">
            From your village plot to a confirmed season plan in three steps
          </h1>
          <p className="text-[16px] text-[#334E68] max-w-2xl leading-relaxed">
            Built for 360 px phones and weak rural connections—every step preserves manual entry when GPS, maps, or external feeds are unavailable.
          </p>
        </div>
      </section>

      {/* 3-Step Journey */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Map Field & Soil Evidence",
              desc: "Pin your plot or select your village from the LGD directory, then record Soil Health Card readings separately from 250 m SoilGrids estimates.",
              href: "/farm",
              cta: "Open My Farm",
              color: "border-t-[#062756]",
              badge: "bg-[#E6ECF5] text-[#062756]",
            },
            {
              step: "02",
              title: "Compare Crops & Stress-Test",
              desc: "Inspect water and drainage suitability first, then calculate break-even prices under -20% yield and price drops.",
              href: "/compare",
              cta: "Compare Crops",
              color: "border-t-[#007A6E]",
              badge: "bg-[#E0F2EF] text-[#007A6E]",
            },
            {
              step: "03",
              title: "Rent Verified Local Gear",
              desc: "Request transparent equipment bookings that automatically replace estimated costs in your saved season budget.",
              href: "/rentals",
              cta: "Browse Rentals",
              color: "border-t-[#57B809]",
              badge: "bg-[#ECFAD9] text-[#4EA808]",
            },
          ].map((item) => (
            <div key={item.step} className={`dash-card p-6 border-t-4 ${item.color} flex flex-col justify-between gap-4 bg-white`}>
              <div className="space-y-3">
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono-figures font-bold ${item.badge}`}>
                  STEP {item.step}
                </span>
                <h2 className="text-[20px] font-bold text-[#062756]">{item.title}</h2>
                <p className="text-[14px] text-[#334E68] leading-relaxed">{item.desc}</p>
              </div>
              <Link href={item.href} className="text-[13px] font-bold text-[#007A6E] hover:underline inline-flex items-center gap-1.5">
                <span>{item.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>

        {/* Role Workspaces */}
        <div className="space-y-5">
          <h2 className="text-[24px] font-bold text-[#062756]">Four roles, one shared source of truth</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Sprout, title: "Farmer", desc: "Compare crops, manage budgets, and request verified rentals." },
              { icon: Tractor, title: "Equipment Owner", desc: "List idle gear, preview farmer savings, and accept bookings atomically." },
              { icon: UserCheck, title: "Local Reviewer", desc: "Verify 3+ independent supplier quotes and approve crop rules." },
              { icon: ShieldCheck, title: "Administrator", desc: "Resolve disputes, inspect audit logs, and monitor system readiness." },
            ].map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.title} className="dash-card p-5 bg-white space-y-2">
                  <Icon className="w-5 h-5 text-[#007A6E]" />
                  <h3 className="text-[16px] font-bold text-[#062756]">{role.title}</h3>
                  <p className="text-[13px] text-[#5C728A] leading-relaxed">{role.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing Gradient CTA */}
        <div className="rounded-[24px] bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#4EA808] p-8 sm:p-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-[26px] sm:text-[32px] font-bold tracking-tight leading-tight">
              Ready to plan your next season with FarmWise?
            </h2>
            <p className="text-[14px] text-[#E0F2EF]">
              Create a farmer or equipment owner account in seconds, or explore the live pilot dashboard right away.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/login?mode=signup"
              className="h-11 px-5 rounded-xl bg-white text-[#062756] hover:bg-[#ECFAD9] text-[14px] font-bold inline-flex items-center gap-2 transition-colors"
            >
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="h-11 px-5 rounded-xl bg-[#062756]/60 hover:bg-[#062756] border border-white/25 text-white text-[14px] font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicSiteShell>
  );
}
