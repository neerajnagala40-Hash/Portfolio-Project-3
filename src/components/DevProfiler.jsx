import { Profiler } from 'react';

// Development-only performance evidence. React's <Profiler> reports how long each
// commit of its subtree took: `actualDuration` (what really re-rendered) vs.
// `baseDuration` (the cost if nothing were memoised). With React.memo working, a
// "Show 12 more" update has a much smaller actual than base duration.
// In production builds this renders its children only (no measuring cost).
function logRender(id, phase, actualDuration, baseDuration) {
  console.log(`[profiler] ${id} ${phase} actual=${actualDuration.toFixed(1)}ms base=${baseDuration.toFixed(1)}ms`);
}

export function DevProfiler({ id, children }) {
  if (!import.meta.env.DEV) return children;
  return <Profiler id={id} onRender={logRender}>{children}</Profiler>;
}
