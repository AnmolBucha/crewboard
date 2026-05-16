import { LayoutDashboard } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
}

export default function LoadingState({ label = 'Loading CrewBoard' }: LoadingStateProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[rgb(var(--theme-bg))]">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgb(var(--theme-primary))]/10 ring-1 ring-[rgb(var(--theme-primary))]/20">
          <LayoutDashboard size={22} className="text-[rgb(var(--theme-primary))]" />
        </div>
        <div className="h-1 w-32 overflow-hidden rounded-full bg-[rgb(var(--theme-border))]">
          <div className="h-full w-1/2 rounded-full bg-[rgb(var(--theme-primary))] animate-[shimmer_1.5s_ease-in-out_infinite]" />
        </div>
        <p className="text-sm text-[rgb(var(--theme-muted))]">{label}</p>
      </div>
    </div>
  );
}
