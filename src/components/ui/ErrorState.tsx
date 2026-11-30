import { Button } from "./Button";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 py-6">
      <div className="h-12 w-12 rounded-full bg-danger-100 flex items-center justify-center text-danger-600">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M12 8v5M12 16h.01M10.3 3.9L2.8 17a1.5 1.5 0 001.3 2.2h16a1.5 1.5 0 001.3-2.2L13.7 3.9a1.5 1.5 0 00-2.6 0z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <p className="text-sm text-ink-700 max-w-xs">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Yenidən cəhd et</Button>}
    </div>
  );
}
