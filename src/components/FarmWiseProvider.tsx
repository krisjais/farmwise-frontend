"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { LocaleCode, UserRole } from "@/domain";
import { TRANSLATIONS, type TranslationPack } from "@/lib/i18n";

export interface SessionUser {
  id: string;
  name: string;
  roles: UserRole[];
  locale: LocaleCode;
  isDemo: boolean;
}

interface FarmWiseContextValue {
  user: SessionUser | null;
  loadingUser: boolean;
  locale: LocaleCode;
  t: TranslationPack;
  selectedVillageCode: string;
  setSelectedVillageCode: (code: string) => void;
  setLocale: (loc: LocaleCode) => Promise<void>;
  demoLogin: (userId: "u_meera" | "u_suresh" | "u_kiran" | "u_reviewer" | "u_admin") => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const FarmWiseContext = createContext<FarmWiseContextValue | null>(null);

export function FarmWiseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [locale, setLocaleState] = useState<LocaleCode>("en-IN");
  const [selectedVillageCode, setSelectedVillageCodeState] = useState("548101");

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (data.user?.locale) {
          setLocaleState(data.user.locale);
        }
      }
    } catch {
      // Offline/API not yet running
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    const savedVillage = window.localStorage.getItem("fw_village");
    if (savedVillage) setSelectedVillageCodeState(savedVillage);
    const savedLocale = window.localStorage.getItem("fw_locale") as LocaleCode | null;
    if (savedLocale && TRANSLATIONS[savedLocale]) setLocaleState(savedLocale);
    refreshUser();
  }, [refreshUser]);

  const setSelectedVillageCode = useCallback((code: string) => {
    setSelectedVillageCodeState(code);
    window.localStorage.setItem("fw_village", code);
  }, []);

  const setLocale = useCallback(
    async (loc: LocaleCode) => {
      setLocaleState(loc);
      window.localStorage.setItem("fw_locale", loc);
      document.documentElement.lang = loc;
      if (user) {
        await fetch("/api/v1/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ locale: loc }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const demoLogin = useCallback(
    async (userId: "u_meera" | "u_suresh" | "u_kiran" | "u_reviewer" | "u_admin") => {
      const res = await fetch("/api/v1/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await fetch("/api/v1/auth/session", { method: "DELETE", credentials: "include" }).catch(() => {});
    window.localStorage.removeItem("fw_guest_draft");
    setUser(null);
  }, []);

  return (
    <FarmWiseContext.Provider
      value={{
        user,
        loadingUser,
        locale,
        t: TRANSLATIONS[locale],
        selectedVillageCode,
        setSelectedVillageCode,
        setLocale,
        demoLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </FarmWiseContext.Provider>
  );
}

export function useFarmWise() {
  const ctx = useContext(FarmWiseContext);
  if (!ctx) throw new Error("useFarmWise must be used inside FarmWiseProvider");
  return ctx;
}
