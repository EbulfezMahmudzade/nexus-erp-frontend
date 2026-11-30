import type { ApiError, ApiErrorCode } from "../types/entities";

export class ApiException extends Error {
  code: ApiErrorCode;
  fieldErrors?: Record<string, string>;

  constructor(err: ApiError) {
    super(err.message);
    this.name = "ApiException";
    this.code = err.code;
    this.fieldErrors = err.fieldErrors;
  }
}

/** Human-readable, non-technical message for each error code — shown in the UI. */
export function friendlyErrorMessage(err: unknown): string {
  if (err instanceof ApiException) {
    switch (err.code) {
      case "UNAUTHORIZED":
        return "Sessiyanızın vaxtı bitib. Yenidən daxil olun.";
      case "FORBIDDEN":
        return "Bu əməliyyat üçün icazəniz yoxdur.";
      case "NOT_FOUND":
        return "Axtardığınız məlumat tapılmadı.";
      case "CONFLICT":
        return "Bu məlumat artıq mövcuddur və ya başqa əməliyyatla ziddiyyət təşkil edir.";
      case "VALIDATION_ERROR":
        return "Daxil etdiyiniz məlumatlarda xəta var. Zəhmət olmasa yoxlayın.";
      case "NETWORK_ERROR":
        return "Şəbəkə əlaqəsində problem yarandı. İnternet bağlantınızı yoxlayın.";
      case "TIMEOUT":
        return "Sorğu vaxtı bitdi. Yenidən cəhd edin.";
      case "SERVER_ERROR":
        return "Serverdə gözlənilməz xəta baş verdi. Bir az sonra yenidən cəhd edin.";
      default:
        return "Naməlum xəta baş verdi.";
    }
  }
  return "Naməlum xəta baş verdi.";
}
