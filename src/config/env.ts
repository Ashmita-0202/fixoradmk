/**
 * Environment access.
 *
 * Vite exposes VITE_-prefixed values to client code. VITE_DEV_API_TARGET and
 * VITE_DEV_PORT are used by vite.config.ts for local development and contain
 * non-secret connection settings. Never put credentials in VITE_* variables.
 */

interface ImportMetaEnvShape {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMetaShape {
  readonly env: ImportMetaEnvShape;
}

const env = (import.meta as unknown as ImportMetaShape).env;

/**
 * Base URL for every API call. Defaults to the relative "/api" so requests stay
 * same-origin and work unchanged behind a dev proxy or a production reverse
 * proxy. Never hardcode an absolute host here.
 */
export const API_BASE_URL = env.VITE_API_BASE_URL ?? "/api";