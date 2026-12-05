/** Environment-only configuration; never import this module into a browser bundle. */
export type AuthConfig = Readonly<{
  url: string;
  publishableKey: string;
  secretKey: string;
  origin: string;
  cookieName: string;
  secure: boolean;
}>;
export type AuthConfiguration = { kind: 'disabled' } | { kind: 'invalid' } | { kind: 'ready'; config: AuthConfig };

function exactOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== value || url.username || url.password || url.search || url.hash) return null;
    return url.origin;
  } catch { return null; }
}
function legacyRole(key: string): unknown {
  try {
    const parts = key.split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')).role;
  } catch { return null; }
}
export function readAuthConfig(env: Readonly<Record<string, string | undefined>>): AuthConfiguration {
  // The pilot must not connect the public production deployment to the disposable Development DB.
  if (env.ALGOACADEMY_REAL_AUTH !== 'true' || env.VERCEL_ENV === 'production') return { kind: 'disabled' };
  const url = exactOrigin(env.NEXT_PUBLIC_SUPABASE_URL);
  const origin = exactOrigin(env.ALGOACADEMY_AUTH_ORIGIN);
  const ref = env.ALGOACADEMY_AUTH_PROJECT_REF;
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secretKey = env.SUPABASE_SECRET_KEY;
  if (!url || !origin || !ref || !publishableKey || !secretKey || publishableKey === secretKey) return { kind: 'invalid' };

  const local = env.ALGOACADEMY_AUTH_TEST_LOOPBACK === 'true' && !env.VERCEL && !env.VERCEL_ENV;
  if (local) {
    if (url !== 'http://127.0.0.1:54321' || origin !== 'http://127.0.0.1:3000' || ref !== 'local'
      || legacyRole(publishableKey) !== 'anon' || legacyRole(secretKey) !== 'service_role') return { kind: 'invalid' };
  } else {
    if (!/^[a-z0-9]{20}$/.test(ref) || url !== 'https://' + ref + '.supabase.co'
      || !origin.startsWith('https://') || !publishableKey.startsWith('sb_publishable_')
      || !secretKey.startsWith('sb_secret_')) return { kind: 'invalid' };
  }
  return { kind: 'ready', config: Object.freeze({url, origin, publishableKey, secretKey, cookieName: 'aa-real-auth-' + ref, secure: !local}) };
}
