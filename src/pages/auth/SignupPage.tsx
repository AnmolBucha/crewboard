import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ArrowRight, LayoutDashboard, Users, CheckCircle, Target } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80, 'Name is too long'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormData = z.infer<typeof schema>;

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(data.email, data.password, data.fullName);
    setIsSubmitting(false);

    if (error) {
      toast.error(
        error.message.includes('already registered')
          ? 'An account with this email already exists'
          : error.message
      );
      return;
    }

    if (needsEmailConfirmation) {
      toast.success('Account created. Check your email to confirm your account.');
      navigate('/login', { replace: true });
      return;
    }

    toast.success('Welcome to CrewBoard!');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[rgb(var(--theme-bg))]">
      <motion.aside
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="relative hidden w-1/2 flex-col overflow-hidden lg:flex"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[rgb(var(--theme-sidebar-bg))] via-[rgb(var(--theme-sidebar-bg))] to-[rgb(var(--theme-primary))/20]" />
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[rgb(var(--theme-primary))]/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[rgb(var(--theme-accent))]/10 blur-3xl" />

        <div className="relative z-10 flex h-full flex-col p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[rgb(var(--theme-primary))] to-[rgb(var(--theme-accent))] shadow-lg">
              <LayoutDashboard size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">CrewBoard</span>
          </div>

          <div className="mt-auto mb-auto max-w-md">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Get Started Free
            </div>
            <h2 className="text-4xl font-bold leading-tight text-white">
              Start building better team workflows
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              Create projects, invite teammates, and manage tasks with clarity and confidence.
            </p>

            <div className="mt-10 space-y-4">
              {[
                { icon: Users, text: 'Invite your team and collaborate in real time' },
                { icon: CheckCircle, text: 'Track tasks from start to finish with Kanban boards' },
                { icon: Target, text: 'Stay on schedule with priority and due date tracking' },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
                    <item.icon size={14} className="text-[rgb(var(--theme-primary-light))]" />
                  </div>
                  <span className="text-sm text-white/50">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/20">&copy; 2026 CrewBoard. All rights reserved.</p>
        </div>
      </motion.aside>

      <main className="flex flex-1 items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[rgb(var(--theme-primary))]">
              <LayoutDashboard size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[rgb(var(--theme-text))]">CrewBoard</span>
          </div>

          <h1 className="mb-1 text-2xl font-bold text-[rgb(var(--theme-text))]">Create your account</h1>
          <p className="mb-7 text-sm text-[rgb(var(--theme-muted))]">Start managing your team's work</p>

          {!isSupabaseConfigured && (
            <div className="mb-5 rounded-xl border border-amber-200/50 bg-amber-50/80 px-4 py-3 text-xs text-amber-800 backdrop-blur-sm">
              Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to `.env` to enable sign up.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-text))]">Full name</label>
              <input
                {...register('fullName')}
                type="text"
                autoComplete="name"
                placeholder="Alex Johnson"
                className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-4 py-2.5 text-sm text-[rgb(var(--theme-text))] transition placeholder:text-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
              />
              {errors.fullName && <p className="mt-1.5 text-xs text-red-500">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-text))]">Work email</label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-4 py-2.5 text-sm text-[rgb(var(--theme-text))] transition placeholder:text-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-text))]">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-4 py-2.5 pr-10 text-sm text-[rgb(var(--theme-text))] transition placeholder:text-[rgb(var(--theme-muted))] focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[rgb(var(--theme-muted))] transition hover:text-[rgb(var(--theme-text))]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 shadow-lg shadow-[rgb(var(--theme-primary))]/20"
            >
              {isSubmitting ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  Create account <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[rgb(var(--theme-muted))]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[rgb(var(--theme-primary))] hover:text-[rgb(var(--theme-primary))]/80"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
