import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useTheme, THEMES, type ThemeId } from '../contexts/ThemeContext';
import { getInitials, getAvatarColor } from '../lib/utils';
import toast from 'react-hot-toast';
import { Sparkles, Palette } from 'lucide-react';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const { profile, updateProfile } = useAuth();
  const { theme, setTheme, themeConfig } = useTheme();
  const [savingProfile, setSavingProfile] = useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: profile?.full_name ?? '' },
  });

  const onSaveProfile = async (data: ProfileFormData) => {
    setSavingProfile(true);
    await updateProfile({ full_name: data.full_name });
    setSavingProfile(false);
    toast.success('Profile updated');
  };

  return (
    <div className="p-5 lg:p-6 max-w-xl">
      <div className="mb-6">
        <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] px-3 py-1 text-[11px] font-semibold text-[rgb(var(--theme-muted))]">
          <Sparkles size={12} className="text-[rgb(var(--theme-primary))]" />
          Settings
        </div>
        <h1 className="text-lg font-bold text-[rgb(var(--theme-text))]">Settings</h1>
        <p className="text-sm text-[rgb(var(--theme-muted))]">Manage your account and preferences</p>
      </div>

      <div className="mb-4 rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5">
        <h2 className="mb-4 text-sm font-bold text-[rgb(var(--theme-text))]">Profile</h2>
        <div className="mb-5 flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold text-white"
            style={{ backgroundColor: getAvatarColor(profile?.full_name || 'U') }}
          >
            {getInitials(profile?.full_name || 'User')}
          </div>
          <div>
            <p className="text-sm font-bold text-[rgb(var(--theme-text))]">{profile?.full_name}</p>
            <p className="text-xs text-[rgb(var(--theme-muted))]">{profile?.email}</p>
          </div>
        </div>
        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-muted))]">
              Full name
            </label>
            <input
              {...profileForm.register('full_name')}
              type="text"
              className="w-full rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-surface))] px-3.5 py-2.5 text-sm text-[rgb(var(--theme-text))] transition focus:border-[rgb(var(--theme-primary))] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--theme-primary))]/20"
            />
            {profileForm.formState.errors.full_name && (
              <p className="mt-1.5 text-xs text-red-500">
                {profileForm.formState.errors.full_name.message}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--theme-muted))]">
              Email
            </label>
            <input
              value={profile?.email ?? ''}
              disabled
              type="email"
              className="w-full cursor-not-allowed rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] px-3.5 py-2.5 text-sm text-[rgb(var(--theme-muted))]"
            />
            <p className="mt-1 text-xs text-[rgb(var(--theme-muted))]">Email cannot be changed</p>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="flex items-center gap-2 rounded-xl bg-[rgb(var(--theme-primary))] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[rgb(var(--theme-primary))]/20 transition-all hover:opacity-90 disabled:opacity-60"
          >
            {savingProfile ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              'Save changes'
            )}
          </button>
        </form>
      </div>

      <div className="mb-4 rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5">
        <h2 className="mb-4 text-sm font-bold text-[rgb(var(--theme-text))]">
          <Palette size={14} className="mr-1.5 inline-block" />
          Theme
        </h2>
        <p className="mb-4 text-xs text-[rgb(var(--theme-muted))]">
          Choose your preferred workspace theme. Currently using <strong>{themeConfig.name}</strong>.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as ThemeId)}
              className={`relative rounded-2xl border-2 p-4 text-left transition-all ${
                theme === t.id
                  ? 'border-[rgb(var(--theme-primary))] bg-[rgb(var(--theme-primary))]/5'
                  : 'border-[rgb(var(--theme-border))] hover:border-[rgb(var(--theme-muted))]/30'
              }`}
            >
              <div
                className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-lg"
                style={{ backgroundColor: t.preview.primary }}
              >
                {t.icon}
              </div>
              <p className="text-xs font-bold text-[rgb(var(--theme-text))]">{t.name}</p>
              <p className="mt-0.5 text-[11px] text-[rgb(var(--theme-muted))]">{t.description}</p>
              {theme === t.id && (
                <div className="absolute right-3 top-3 h-3 w-3 rounded-full bg-[rgb(var(--theme-primary))]" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-card))] p-5">
        <h2 className="mb-1 text-sm font-bold text-[rgb(var(--theme-text))]">Account</h2>
        <p className="mb-3 text-xs text-[rgb(var(--theme-muted))]">Your account is secured and active.</p>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs text-[rgb(var(--theme-muted))]">Active session</span>
        </div>
      </div>
    </div>
  );
}
