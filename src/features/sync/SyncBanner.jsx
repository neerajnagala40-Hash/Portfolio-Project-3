import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import styled from 'styled-components';
import { selectSync, writeErrorDismissed } from './syncSlice.js';
import { layout } from '../../theme/tokens.js';
import { isFirebaseConfigured } from '../../services/firebaseConfig.js';

function t(name) { return function readToken(p) { return p.theme[name]; }; }

const Bar = styled.div`
  background: ${t('warningBg')};
  color: ${t('warningText')};
  border-bottom: 1px solid ${t('divider')};
`;

const Inner = styled.div`
  max-width: ${layout.maxWidth};
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1rem;
  p { margin: 0; flex: 1; min-width: 12rem; }
  button {
    min-height: 2.5rem;
    padding: 0 0.75rem;
    border-radius: ${layout.radius};
    border: 1px solid currentColor;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
`;

// Tracks the browser's online/offline state for the banner.
function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(function listen() {
    function goOnline() { setOnline(true); }
    function goOffline() { setOnline(false); }
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return function stop() {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);
  return online;
}

export function SyncBanner() {
  const dispatch = useDispatch();
  const { mode, error, writeError } = useSelector(selectSync);
  const online = useOnline();

  let message = null;
  let action = null;
  if (mode === 'failed' || error) {
    message = error;
    action = <button type="button" onClick={function reload() { window.location.reload(); }}>Reload</button>;
  } else if (writeError) {
    message = `Your last change was not saved. ${writeError}`;
    action = <button type="button" onClick={function dismiss() { dispatch(writeErrorDismissed()); }}>Dismiss</button>;
  } else if (!online) {
    message = 'You are offline. Recipes may not load; your planner changes will sync when you reconnect.';
  } else if (mode === 'local' || (mode === 'starting' && !isFirebaseConfigured)) {
    // Shown from the first render (not after start-up) so it doesn't push the page down.
    message = 'Cloud sync is not set up, so your favourites and plans are saved in this browser only.';
  }

  // The live region exists all the time (empty when there is nothing to say), so
  // screen readers announce new messages reliably.
  return (
    <div role="status" aria-live="polite">
      {message ? (
        <Bar>
          <Inner>
            <p>{message}</p>
            {action}
          </Inner>
        </Bar>
      ) : null}
    </div>
  );
}
