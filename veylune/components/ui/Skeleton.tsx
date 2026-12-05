export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-lg ${className}`} aria-hidden />;
}
export function TrackRowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="space-y-1" role="status" aria-label="Memuat">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-2">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
        </div>
      ))}
    </div>
  );
}
export function CardRowSkeleton({ round = false }: { round?: boolean }) {
  return (
    <div className="flex gap-3 overflow-hidden px-4" role="status" aria-label="Memuat">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="w-32 shrink-0 space-y-2">
          <Skeleton className={`aspect-square w-full ${round ? "rounded-full" : "rounded-xl"}`} />
          <Skeleton className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}
