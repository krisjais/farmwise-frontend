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

export interface AuthActionResult {
  ok: boolean;
  user?: SessionUser;
  error?: string;
}

export interface RegisterInput {
  name: string;
  contact: string;
  password: string;
  role: "farmer" | "owner";
  locale: LocaleCode;
}

interface FarmWiseContextValue {
  user: SessionUser | null;
  loadingUser: boolean;
  locale: LocaleCode;
  t: TranslationPack;
  selectedVillageCode: string;
  guestVillageSelected: boolean;
  setSelectedVillageCode: (code: string, fromUserAction?: boolean) => void;
  activeFieldId: string | null;
  setActiveFieldId: (fieldId: string | null) => void;
  setupSkipped: boolean;
  setSetupSkipped: (skipped: boolean) => void;
  voiceTtsEnabled: boolean;
  setVoiceTtsEnabled: (enabled: boolean) => void;
  voiceSttEnabled: boolean;
  setVoiceSttEnabled: (enabled: boolean) => void;
  preferredVoiceUri: string | null;
  setPreferredVoiceUri: (uri: string | null) => void;
  setLocale: (loc: LocaleCode) => Promise<void>;
  login: (contact: string, password: string) => Promise<AuthActionResult>;
  register: (input: RegisterInput) => Promise<AuthActionResult>;
  demoLogin: (userId: "u_meera" | "u_suresh" | "u_kiran" | "u_bidkin_owner" | "u_reviewer" | "u_admin") => Promise<SessionUser | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const FarmWiseContext = createContext<FarmWiseContextValue | null>(null);

function clearSharedDevicePrivateState() {
  if (typeof window === "undefined") return;
  const prefixes = ["fw_active_field:", "fw_setup_skipped:", "fw_chat_", "fw_dash_cache_", "fw_pending_"];
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key) continue;
        if (
          key === "fw_guest_draft" ||
          key === "fw_village" ||
          key === "fw_guest_village_picked" ||
          prefixes.some((p) => key.startsWith(p))
        ) {
          keysToRemove.push(key);
        }
      }
      for (const k of keysToRemove) storage.removeItem(k);
    } catch {
      // Ignore storage access errors
    }
  }
}

export function FarmWiseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [locale, setLocaleState] = useState<LocaleCode>("en-IN");
  const [selectedVillageCode, setSelectedVillageCodeState] = useState("548101");
  const [guestVillageSelected, setGuestVillageSelected] = useState(false);
  const [activeFieldId, setActiveFieldIdState] = useState<string | null>(null);
  const [setupSkipped, setSetupSkippedState] = useState(false);
  const [voiceTtsEnabled, setVoiceTtsState] = useState(true);
  const [voiceSttEnabled, setVoiceSttState] = useState(true);
  const [preferredVoiceUri, setPreferredVoiceUriState] = useState<string | null>(null);

  const syncUserScopedPrefs = useCallback((u: SessionUser | null) => {
    if (typeof window === "undefined") return;
    if (!u) {
      setActiveFieldIdState(null);
      setSetupSkippedState(false);
      return;
    }
    const savedField = window.localStorage.getItem(`fw_active_field:${u.id}`);
    setActiveFieldIdState(savedField || null);
    const skipped = window.localStorage.getItem(`fw_setup_skipped:${u.id}`) === "true";
    setSetupSkippedState(skipped);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        const u = (data.user ?? null) as SessionUser | null;
        setUser(u);
        if (u?.locale) {
          setLocaleState(u.locale);
        }
        syncUserScopedPrefs(u);
      }
    } catch {
      // Offline/API not yet running
    } finally {
      setLoadingUser(false);
    }
  }, [syncUserScopedPrefs]);

  useEffect(() => {
    const savedVillage = window.localStorage.getItem("fw_village");
    if (savedVillage) setSelectedVillageCodeState(savedVillage);
    setGuestVillageSelected(window.localStorage.getItem("fw_guest_village_picked") === "true");
    const savedLocale = window.localStorage.getItem("fw_locale") as LocaleCode | null;
    if (savedLocale && TRANSLATIONS[savedLocale]) setLocaleState(savedLocale);
    const ttsPref = window.localStorage.getItem("fw_voice_tts");
    if (ttsPref === "false") setVoiceTtsState(false);
    const sttPref = window.localStorage.getItem("fw_voice_stt");
    if (sttPref === "false") setVoiceSttState(false);
    const savedVoiceUri = window.localStorage.getItem("fw_voice_uri");
    if (savedVoiceUri) setPreferredVoiceUriState(savedVoiceUri);
    refreshUser();
  }, [refreshUser]);

  const setSelectedVillageCode = useCallback((code: string, fromUserAction = true) => {
    setSelectedVillageCodeState(code);
    window.localStorage.setItem("fw_village", code);
    if (fromUserAction) {
      setGuestVillageSelected(true);
      window.localStorage.setItem("fw_guest_village_picked", "true");
    }
  }, []);

  const setActiveFieldId = useCallback(
    (fieldId: string | null) => {
      setActiveFieldIdState(fieldId);
      if (typeof window !== "undefined" && user) {
        if (fieldId) {
          window.localStorage.setItem(`fw_active_field:${user.id}`, fieldId);
          window.localStorage.removeItem(`fw_setup_skipped:${user.id}`);
          setSetupSkippedState(false);
        } else {
          window.localStorage.removeItem(`fw_active_field:${user.id}`);
        }
      }
    },
    [user]
  );

  const setSetupSkipped = useCallback(
    (skipped: boolean) => {
      setSetupSkippedState(skipped);
      if (typeof window !== "undefined" && user) {
        if (skipped) {
          window.localStorage.setItem(`fw_setup_skipped:${user.id}`, "true");
        } else {
          window.localStorage.removeItem(`fw_setup_skipped:${user.id}`);
        }
      }
    },
    [user]
  );

  const setVoiceTtsEnabled = useCallback((enabled: boolean) => {
    setVoiceTtsState(enabled);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("fw_voice_tts", String(enabled));
      if (!enabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, []);

  const setVoiceSttEnabled = useCallback((enabled: boolean) => {
    setVoiceSttState(enabled);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("fw_voice_stt", String(enabled));
    }
  }, []);

  const setPreferredVoiceUri = useCallback((uri: string | null) => {
    setPreferredVoiceUriState(uri);
    if (typeof window !== "undefined") {
      if (uri) window.localStorage.setItem("fw_voice_uri", uri);
      else window.localStorage.removeItem("fw_voice_uri");
    }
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

  const login = useCallback(
    async (contact: string, password: string): Promise<AuthActionResult> => {
      try {
        const res = await fetch("/api/v1/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ contact, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error?.message ?? "Sign in failed." };
        }
        setUser(data.user);
        if (data.user?.locale) setLocaleState(data.user.locale);
        syncUserScopedPrefs(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: "Could not reach the FarmWise server." };
      }
    },
    [syncUserScopedPrefs]
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthActionResult> => {
      try {
        const res = await fetch("/api/v1/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(input),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error?.message ?? "Could not create account." };
        }
        setUser(data.user);
        if (data.user?.locale) setLocaleState(data.user.locale);
        syncUserScopedPrefs(data.user);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: "Could not reach the FarmWise server." };
      }
    },
    [syncUserScopedPrefs]
  );

  const demoLogin = useCallback(
    async (userId: "u_meera" | "u_suresh" | "u_kiran" | "u_bidkin_owner" | "u_reviewer" | "u_admin"): Promise<SessionUser | null> => {
      const res = await fetch("/api/v1/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user?.locale) setLocaleState(data.user.locale);
        syncUserScopedPrefs(data.user);
        return data.user;
      }
      return null;
    },
    [syncUserScopedPrefs]
  );

  const logout = useCallback(async () => {
    await fetch("/api/v1/auth/session", { method: "DELETE", credentials: "include" }).catch(() => {});
    clearSharedDevicePrivateState();
    setUser(null);
    setActiveFieldIdState(null);
    setSetupSkippedState(false);
    setSelectedVillageCodeState("548101");
    setGuestVillageSelected(false);
  }, []);

  return (
    <FarmWiseContext.Provider
      value={{
        user,
        loadingUser,
        locale,
        t: TRANSLATIONS[locale],
        selectedVillageCode,
        guestVillageSelected,
        setSelectedVillageCode,
        activeFieldId,
        setActiveFieldId,
        setupSkipped,
        setSetupSkipped,
        voiceTtsEnabled,
        setVoiceTtsEnabled,
        voiceSttEnabled,
        setVoiceSttEnabled,
        preferredVoiceUri,
        setPreferredVoiceUri,
        setLocale,
        login,
        register,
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
