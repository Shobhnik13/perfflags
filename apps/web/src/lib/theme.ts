export type Theme = 'light' | 'dark';

export const themeCookieName = 'perfflags-theme';

const themeCookieMaxAgeSeconds = 60 * 60 * 24 * 365;

export function parseTheme(candidate: string | undefined): Theme | null {
  return candidate === 'light' || candidate === 'dark' ? candidate : null;
}

export function readCurrentTheme(): Theme {
  const chosenTheme = parseTheme(document.documentElement.dataset.theme);

  if (chosenTheme) {
    return chosenTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.cookie = `${themeCookieName}=${theme}; path=/; max-age=${themeCookieMaxAgeSeconds}; samesite=lax`;
}
