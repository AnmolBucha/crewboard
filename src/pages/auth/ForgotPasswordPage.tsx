import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, LayoutDashboard } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';

const schema = z.object({ email: z.string().email('Enter a valid email') });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    if (!isSupabaseConfigured) {
      toast.error('Missing VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setIsSubmitting(false);
    if (error) {
      toast.error('Failed to send reset email');
      return;
    }
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[rgb(var(--theme-bg))] p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        <div className="mb-10 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--theme-primary))]">
            <LayoutDashboard size={16} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[rgb(var(--theme-text))]">CrewBoard</span>
        </div>

        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50/50 ring-1 ring-emerald-200/50">
              <CheckCircle size={28} className="text-emerald-500" />
            </div>
            <h1 className="mb-2 text-xl font-bold text-[rgb(var(--theme-text))]">Check your inbox</h1>
            <p className="mb-6 text-sm text-[rgb(var(--theme-muted))]">
              We sent a password reset link to your email. It may take a minute to arrive.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[rgb(var(--theme-primary))] hover:text-[rgb(var(--theme-primary))]/80"
            >
              <ArrowLeft size={14} /> Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="mb-1 text-2xl font-bold text-[rgb(var(--theme-text))]">Reset password</h1>
            <p className="mb-7 text-sm text-[rgb(var(--theme-muted))]">
              Enter your email and we'll send you a reset link.
            </p>
            {!isSupabaseConfigured && (
              <div className="mb-5 rounded-xl border border-amber-200/50 bg-amber-50/80 px-4 py-3 text-xs text-amber-800 backdrop-blur-sm">
                Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to a local `.env` file to enable
                password reset.
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-text))]">Email</label>
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-4 py-2.5 text-sm text-[rgb(var(--theme-text))] transition placeholder:text-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
                />
                {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-60 shadow-lg shadow-[rgb(var(--theme-primary))]/20"
              >
                {isSubmitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  'Send reset link'
                )}
              </button>
            </form>
            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]"
              >
                <ArrowLeft size={14} /> Back to sign in
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
