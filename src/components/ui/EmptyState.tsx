import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  hint?: string;
}

export default function EmptyState({ icon: Icon, title, description, action, hint }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgb(var(--theme-primary))]/5 ring-1 ring-[rgb(var(--theme-primary))]/10">
        <Icon size={24} className="text-[rgb(var(--theme-primary))]" />
      </div>
      <h3 className="mb-1.5 text-sm font-bold text-[rgb(var(--theme-text))]">{title}</h3>
      <p className="mb-6 max-w-xs text-xs leading-5 text-[rgb(var(--theme-muted))]">{description}</p>
      {action}
      {hint && (
        <div className="mt-6 rounded-xl border border-dashed border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-4 py-3 text-xs text-[rgb(var(--theme-muted))]/60">
          {hint}
        </div>
      )}
    </motion.div>
  );
}
