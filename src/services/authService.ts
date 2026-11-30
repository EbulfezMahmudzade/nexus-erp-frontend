import { delay } from "../lib/utils";
import { ApiException } from "./apiError";
import { currentUser, branches } from "./mockData";
import type { User, Branch } from "../types/entities";

// NOT: Real backend auth strukturu məlum olana qədər bu funksiyalar mock işləyir.
// Login -> token saxlanması (məs. httpOnly cookie və ya localStorage) burada aparılmalıdır.
// Backend JWT/session strukturunu təqdim etdikdə YALNIZ bu fayl dəyişməlidir.

export async function login(email: string, password: string): Promise<User> {
  if (!email.trim() || !password.trim()) {
    throw new ApiException({ code: "VALIDATION_ERROR", message: "E-mail və şifrə tələb olunur" });
  }
  if (password.length < 4) {
    throw new ApiException({ code: "UNAUTHORIZED", message: "E-mail və ya şifrə yanlışdır" });
  }
  return delay(currentUser, 700);
}

export async function logout(): Promise<void> {
  return delay(undefined, 300);
}

export async function getSession(): Promise<User | null> {
  const has = sessionStorage.getItem("nexus_session");
  if (!has) return null;
  return delay(currentUser, 300);
}

export async function switchBranch(branchId: string): Promise<Branch> {
  const b = branches.find((x) => x.id === branchId);
  if (!b) throw new ApiException({ code: "NOT_FOUND", message: "Filial tapılmadı" });
  return delay(b, 400);
}

export function getAllBranches(): Branch[] {
  return branches;
}
