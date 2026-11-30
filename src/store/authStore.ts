import { create } from "zustand";
import type { User, Branch } from "../types/entities";
import * as authService from "../services/authService";

interface AuthState {
  user: User | null;
  status: "idle" | "loading" | "authenticated" | "unauthenticated";
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
  switchBranch: (branchId: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: "idle",
  error: null,

  restoreSession: async () => {
    set({ status: "loading" });
    const user = await authService.getSession();
    set(user ? { user, status: "authenticated" } : { user: null, status: "unauthenticated" });
  },

  login: async (email, password) => {
    set({ status: "loading", error: null });
    try {
      const user = await authService.login(email, password);
      sessionStorage.setItem("nexus_session", "1");
      set({ user, status: "authenticated" });
    } catch (e) {
      set({ status: "unauthenticated", error: e instanceof Error ? e.message : "Xəta baş verdi" });
      throw e;
    }
  },

  logout: async () => {
    await authService.logout();
    sessionStorage.removeItem("nexus_session");
    set({ user: null, status: "unauthenticated" });
  },

  switchBranch: async (branchId: string) => {
    const branch: Branch = await authService.switchBranch(branchId);
    const user = get().user;
    if (user) set({ user: { ...user, activeBranch: branch } });
  },
}));
