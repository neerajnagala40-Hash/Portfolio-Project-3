import { makeStore } from './makeStore.js';
import { createLoggerMiddleware } from './loggerMiddleware.js';
import { api } from '../services/api.js';
import { getCloud } from '../services/cloud.js';

// Environments: Vite sets import.meta.env.DEV to true for `npm run dev` and false for
// `npm run build`, so the logger exists only in development.
const logger = import.meta.env.DEV
  ? createLoggerMiddleware({ now: function perfNow() { return performance.now(); } })
  : null;

export const store = makeStore({ extra: { api: api, getCloud: getCloud }, logger: logger });
