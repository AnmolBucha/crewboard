import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Sparkles, Zap, Shield, Users, ArrowRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormData = z.infer<typeof schema>;
type LoginMode = 'admin' | 'member';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginMode, setLoginMode] = useState<LoginMode>('member');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    const { error } = await signIn(data.email, data.password);
    setIsSubmitting(false);

    if (error) {
      toast.error(
        error.message.includes('Missing VITE_') || error.message.includes('Email not confirmed')
          ? error.message
          : 'Unable to sign in with those credentials'
      );
      return;
    }

    toast.success('Welcome back to CrewBoard');
    navigate('/dashboard', { replace: true });
  };

  const tips = [
    { icon: Sparkles, text: 'Create projects and assign tasks to your team' },
    { icon: Zap, text: 'Track progress with visual Kanban boards' },
    { icon: Shield, text: 'Role-based access for admins and members' },
  ];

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
              Productivity Platform
            </div>
            <h2 className="text-4xl font-bold leading-tight text-white">
              {loginMode === 'admin'
                ? 'Manage your workspace with full control'
                : 'Stay on top of your team tasks'}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/60">
              {loginMode === 'admin'
                ? 'Create projects, manage members, and track delivery across your entire team.'
                : 'View your assignments, update task status, and collaborate in real time.'}
            </p>

            <div className="mt-10 space-y-4">
              {tips.map((tip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
                    <tip.icon size={14} className="text-[rgb(var(--theme-primary-light))]" />
                  </div>
                  <span className="text-sm text-white/50">{tip.text}</span>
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

          <AnimatePresence mode="wait">
            <motion.div
              key={loginMode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 rounded-2xl bg-[rgb(var(--theme-surface))] border border-[rgb(var(--theme-border))] p-1 shadow-sm">
                <div className="flex">
                  <button
                    onClick={() => setLoginMode('member')}
                    className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                      loginMode === 'member'
                        ? 'bg-[rgb(var(--theme-primary))] text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20'
                        : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                    }`}
                  >
                    <Users size={14} className="mr-1.5 inline-block" />
                    Member Login
                  </button>
                  <button
                    onClick={() => setLoginMode('admin')}
                    className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                      loginMode === 'admin'
                        ? 'bg-[rgb(var(--theme-primary))] text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20'
                        : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                    }`}
                  >
                    <Shield size={14} className="mr-1.5 inline-block" />
                    Admin Login
                  </button>
                </div>
              </div>

              <h1 className="mb-1 text-2xl font-bold text-[rgb(var(--theme-text))]">
                {loginMode === 'admin' ? 'Admin Access' : 'Welcome back'}
              </h1>
              <p className="mb-6 text-sm text-[rgb(var(--theme-muted))]">
                {loginMode === 'admin'
                  ? 'Sign in with your admin credentials'
                  : 'Sign in to your workspace'}
              </p>
            </motion.div>
          </AnimatePresence>

          {!isSupabaseConfigured && (
            <div className="mb-5 rounded-xl border border-amber-200/50 bg-amber-50/80 px-4 py-3 text-xs text-amber-800 backdrop-blur-sm">
              Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to `.env` to enable authentication.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-text))]">Email</label>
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
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold text-[rgb(var(--theme-text))]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[rgb(var(--theme-primary))] hover:text-[rgb(var(--theme-primary))]/80"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
                  {loginMode === 'admin' ? 'Sign in as Admin' : 'Sign in'}{' '}
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[rgb(var(--theme-muted))]">
            New to CrewBoard?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[rgb(var(--theme-primary))] hover:text-[rgb(var(--theme-primary))]/80"
            >
              Create an account
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
