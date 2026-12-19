import { useContext } from 'react';
import { ThemeContext } from './ThemeContext.jsx';

// Custom hook over useContext. Why: one import for components, and a clear error if
// a component is ever rendered outside the provider.
export function useTheme() {
  const value = useContext(ThemeContext);
  if (value === null) {
    throw new Error('useTheme must be used inside <ThemeModeProvider>.');
  }
  return value;
}
