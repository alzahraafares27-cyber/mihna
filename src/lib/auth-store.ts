"use client";

import { create } from "zustand";

export type Role = "SEEKER" | "COMPANY";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type AuthState = {
  user: AuthUser | null;
  seekerId: string | null;
  companyId: string | null;
  loading: boolean;
  hydrated: boolean;
  setAuth: (data: {
    user: AuthUser;
    seekerId?: string | null;
    companyId?: string | null;
  }) => void;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  seekerId: null,
  companyId: null,
  loading: false,
  hydrated: false,
  setAuth: ({ user, seekerId, companyId }) =>
  set({
    user,
    seekerId: seekerId ?? null,
    companyId: companyId ?? null,
    hydrated: true,
  }),
  logout: async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    set({ user: null, seekerId: null, companyId: null });
  },
  refresh: async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        set({ user: null, hydrated: true });
        return;
      }
      const data = await res.json();
      if (data.user) {
        set({
          user: data.user,
          seekerId: data.seekerId ?? null,
          companyId: data.companyId ?? null,
          hydrated: true,
        });
      } else {
        set({ user: null, seekerId: null, companyId: null, hydrated: true });
      }
    } catch {
      set({ hydrated: true });
    }
  },
}));
