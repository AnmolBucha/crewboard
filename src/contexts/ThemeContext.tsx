import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export type ThemeId = 'aurora-light' | 'midnight-tech' | 'forest-focus' | 'sunset-studio';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  icon: string;
  preview: {
    primary: string;
    surface: string;
    accent: string;
  };
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'midnight-tech',
    name: 'Midnight Tech',
    description: 'Dark with cyan and violet accents',
    icon: '🌙',
    preview: { primary: '#6366F1', surface: '#121629', accent: '#06B6D4' },
  },
  {
    id: 'aurora-light',
    name: 'Aurora Light',
    description: 'Clean white with blue-purple accents',
    icon: '☀️',
    preview: { primary: '#6366F1', surface: '#FFFFFF', accent: '#3B82F6' },
  },
  {
    id: 'forest-focus',
    name: 'Forest Focus',
    description: 'Dark green slate with mint accents',
    icon: '🌲',
    preview: { primary: '#10B981', surface: '#16212C', accent: '#06B6D4' },
  },
  {
    id: 'sunset-studio',
    name: 'Sunset Studio',
    description: 'Warm dark with orange and pink accents',
    icon: '🌅',
    preview: { primary: '#F97316', surface: '#1C1420', accent: '#EC4899' },
  },
];

interface ThemeContextType {
  theme: ThemeId;
  themeConfig: ThemeConfig;
  setTheme: (theme: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getInitialTheme(): ThemeId {
  try {
    const stored = localStorage.getItem('crewboard-theme');
    if (stored && THEMES.some((t) => t.id === stored)) {
      return stored as ThemeId;
    }
  } catch {
    // localStorage not available
  }
  return 'midnight-tech';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(getInitialTheme);

  const applyTheme = useCallback((newTheme: ThemeId) => {
    document.documentElement.classList.remove(
      'theme-midnight-tech',
      'theme-aurora-light',
      'theme-forest-focus',
      'theme-sunset-studio'
    );
    document.documentElement.classList.add(`theme-${newTheme}`);
    try {
      localStorage.setItem('crewboard-theme', newTheme);
    } catch {
      // localStorage not available
    }
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme, applyTheme]);

  const setTheme = useCallback((newTheme: ThemeId) => {
    setThemeState(newTheme);
  }, []);

  const themeConfig = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <ThemeContext.Provider value={{ theme, themeConfig, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
