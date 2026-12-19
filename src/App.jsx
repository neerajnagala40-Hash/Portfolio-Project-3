import { RouterProvider } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeModeProvider } from './context/ThemeContext.jsx';
import { GlobalStyle } from './theme/GlobalStyle.js';
import { router } from './routes/router.jsx';
import { store } from './app/store.js';

export function App() {
  return (
    <Provider store={store}>
      <ThemeModeProvider>
        <GlobalStyle />
        <RouterProvider router={router} />
      </ThemeModeProvider>
    </Provider>
  );
}
