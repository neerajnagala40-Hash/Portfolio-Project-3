import { RouterProvider } from 'react-router-dom';
import { ThemeModeProvider } from './context/ThemeContext.jsx';
import { GlobalStyle } from './theme/GlobalStyle.js';
import { router } from './routes/router.jsx';

export function App() {
  return (
    <ThemeModeProvider>
      <GlobalStyle />
      <RouterProvider router={router} />
    </ThemeModeProvider>
  );
}
