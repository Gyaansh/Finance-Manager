export const themes = [
  {
    id: 'default',
    name: 'Modern Slate',
    colors: {
      surface: '#f8fafc',
      surfaceLowest: '#ffffff',
      surfaceLow: '#f1f5f9',
      surfaceContainerLowest: '#ffffff',
      surfaceContainer: '#e2e8f0',
      surfaceHigh: '#cbd5e1',
      primary: '#2563eb',
      primaryContainer: '#3b82f6',
      tertiary: '#10b981',
      textMain: '#0f172a',
      textMuted: '#64748b',
    }
  },
  {
    id: 'midnight',
    name: 'Midnight Purple',
    colors: {
      surface: '#0f172a',
      surfaceLowest: '#010a14',
      surfaceLow: '#0a1c31',
      surfaceContainerLowest: '#010a14',
      surfaceContainer: '#12253d',
      surfaceHigh: '#1a2f4a',
      primary: '#8b5cf6',
      primaryContainer: '#a78bfa',
      tertiary: '#f472b6',
      textMain: '#f8fafc',
      textMuted: '#94a3b8',
    }
  },
  {
    id: 'forest',
    name: 'Forest Green',
    colors: {
      surface: '#f0fdf4',
      surfaceLowest: '#ffffff',
      surfaceLow: '#f0fdf4',
      surfaceContainerLowest: '#ffffff',
      surfaceContainer: '#dcfce7',
      surfaceHigh: '#bbf7d0',
      primary: '#059669',
      primaryContainer: '#10b981',
      tertiary: '#fbbf24',
      textMain: '#064e3b',
      textMuted: '#166534',
    }
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    colors: {
      surface: '#ecfeff',
      surfaceLowest: '#ffffff',
      surfaceLow: '#ecfeff',
      surfaceContainerLowest: '#ffffff',
      surfaceContainer: '#cffafe',
      surfaceHigh: '#a5f3fc',
      primary: '#0891b2',
      primaryContainer: '#22d3ee',
      tertiary: '#f97316',
      textMain: '#164e63',
      textMuted: '#0e7490',
    }
  },
  {
    id: 'sunset',
    name: 'Warm Sunset',
    colors: {
      surface: '#fff1f2',
      surfaceLowest: '#ffffff',
      surfaceLow: '#fff1f2',
      surfaceContainerLowest: '#ffffff',
      surfaceContainer: '#ffe4e6',
      surfaceHigh: '#fecdd3',
      primary: '#e11d48',
      primaryContainer: '#fb7185',
      tertiary: '#fbbf24',
      textMain: '#881337',
      textMuted: '#be123c',
    }
  }
];

export const applyTheme = (themeId, isDark = false) => {
  const theme = themes.find(t => t.id === themeId) || themes[0];
  const root = document.documentElement;

  // Always apply Accent colors (Primary, Tertiary)
  root.style.setProperty('--primary', theme.colors.primary);
  root.style.setProperty('--primary-container', theme.colors.primaryContainer);
  root.style.setProperty('--tertiary', theme.colors.tertiary);

  const surfaceAndTextMap = {
    '--surface': theme.colors.surface,
    '--surface-lowest': theme.colors.surfaceLowest,
    '--surface-low': theme.colors.surfaceLow,
    '--surface-container-lowest': theme.colors.surfaceContainerLowest,
    '--surface-container': theme.colors.surfaceContainer,
    '--surface-container-highest': theme.colors.surfaceHigh,
    '--surface-high': theme.colors.surfaceHigh,
    '--text-main': theme.colors.textMain,
    '--text-muted': theme.colors.textMuted,
  };

  if (isDark) {
    // In dark mode, we let the .dark class in CSS handle the background/text
    // so we REMOVE any inline overrides for these variables
    for (const v of Object.keys(surfaceAndTextMap)) {
      root.style.removeProperty(v);
    }
  } else {
    // In light mode, apply the theme palette values
    for (const [v, val] of Object.entries(surfaceAndTextMap)) {
      root.style.setProperty(v, val);
    }
  }
};
