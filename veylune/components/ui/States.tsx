import type { ReactNode } from "react";
import { AlertCircle, WifiOff } from "lucide-react";

export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center">
      {icon && <div className="mb-4 text-mute">{icon}</div>}
      <p className="text-base font-semibold">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-sm text-mute">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry, offline }: { message: string; onRetry?: () => void; offline?: boolean }) {
  return (
    <div className="flex flex-col items-center px-8 py-14 text-center" role="alert">
      <div className="mb-4 text-mute">{offline ? <WifiOff className="h-8 w-8" /> : <AlertCircle className="h-8 w-8" />}</div>
      <p className="text-base font-semibold">{offline ? "Tidak ada koneksi" : "Terjadi masalah"}</p>
      <p className="mt-1 max-w-xs text-sm text-mute">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-5 rounded-pill bg-white px-6 py-2.5 text-sm font-semibold text-black active:scale-95">
          Coba lagi
        </button>
      )}
    </div>
  );
}
