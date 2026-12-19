// Pure helpers for the theme choice, so the rules can be tested without a browser.
export const THEME_STORAGE_KEY = 'mealmap-theme';

// Why this order: an explicit choice the user made in MealMap wins; otherwise we
// follow the operating system's setting (prefers-color-scheme).
export function resolveInitialMode(savedValue, systemPrefersDark) {
  if (savedValue === 'light' || savedValue === 'dark') {
    return savedValue;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

export function nextMode(mode) {
  return mode === 'dark' ? 'light' : 'dark';
}
