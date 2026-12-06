export function SkeletonBlock({ className = 'h-20 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-steel/60 ${className}`} />;
}
