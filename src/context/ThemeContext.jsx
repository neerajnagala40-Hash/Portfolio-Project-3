import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeProvider as StyledThemeProvider } from 'styled-components';
import { themes } from '../theme/tokens.js';
import { resolveInitialMode, nextMode, THEME_STORAGE_KEY } from '../lib/themeMode.js';

// Why Context (not Redux) for the theme: it is one value that rarely changes and is
// read by many components. Context avoids passing it through every level (prop
// drilling) without the ceremony of a Redux slice.
export const ThemeContext = createContext(null);

function readInitialMode() {
  let saved = null;
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch (error) {
    // Why: localStorage can be blocked (private mode, strict settings); fall back quietly.
    saved = null;
  }
  const prefersDark = Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return resolveInitialMode(saved, prefersDark);
}

export function ThemeModeProvider({ children }) {
  // Lazy initial state: read localStorage once, not on every render.
  const [mode, setMode] = useState(readInitialMode);

  useEffect(function applyMode() {
    // Why: tells the browser to draw native controls (scrollbars, date pickers) to match.
    document.documentElement.style.colorScheme = mode;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      // Saving is a nice-to-have; the theme still works for this visit.
    }
  }, [mode]);

  const toggleMode = useCallback(function toggleMode() {
    setMode(nextMode);
  }, []);

  // Why useMemo: a new object every render would re-render every consumer.
  const value = useMemo(function buildValue() {
    return { mode: mode, toggleMode: toggleMode };
  }, [mode, toggleMode]);

  return (
    <ThemeContext.Provider value={value}>
      <StyledThemeProvider theme={themes[mode]}>{children}</StyledThemeProvider>
    </ThemeContext.Provider>
  );
}
