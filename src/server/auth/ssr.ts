import 'server-only';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import type { AuthConfig } from './config';
import { resolvePrincipal, type VerifiedIdentity } from './principal';

const noStoreFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: 'no-store', redirect: 'error' });
export const privateHeaders = { 'Cache-Control': 'private, no-store, max-age=0', Pragma: 'no-cache', Expires: '0', Vary: 'Cookie', 'X-Content-Type-Options': 'nosniff' };
export function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: privateHeaders });
}

export function authContext(request: NextRequest, config: AuthConfig) {
  const cookieJar = new Map(request.cookies.getAll().map(c => [c.name, c.value]));
  const pending = new Map<string, { value: string; options: CookieOptions }>();
  const client = createServerClient(config.url, config.publishableKey, {
    cookieOptions: {name: config.cookieName, path: '/', httpOnly: true, secure: config.secure, sameSite: 'lax'},
    cookies: {
      getAll: () => [...cookieJar].map(([name, value]) => ({ name, value })),
      setAll(items) {
        for (const {name, value, options} of items) {
          if (options.maxAge === 0) cookieJar.delete(name);
          else cookieJar.set(name, value);
          pending.set(name, {value, options});
        }
      },
    },
    global: {fetch: noStoreFetch},
  });

  async function verifyIdentity(): Promise<VerifiedIdentity> {
    const {data, error} = await client.auth.getUser();
    if (error) {
      if (error.name === 'AuthSessionMissingError' || error.status === 400 || error.status === 401 || error.status === 403) {
        return {kind: 'unauthenticated'};
      }
      return {kind: 'unavailable'};
    }
    if (!data.user) return {kind: 'unauthenticated'};
    return {kind: 'verified', userId: data.user.id, isAnonymous: data.user.is_anonymous === true};
  }

  async function readElevatedGrants(verifiedUserId: string): Promise<unknown> {
    // Separate stateless privileged client: never reuse the user's Authorization header or session.
    const registry = createClient(config.url, config.secretKey, {
      auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false},
      global: {fetch: noStoreFetch},
    });
    const {data, error} = await registry.from('user_roles').select('user_id,role').eq('user_id', verifiedUserId).limit(3);
    if (error) throw new Error('Role registry unavailable');
    return data;
  }

  return {
    client,
    principal: () => resolvePrincipal({verifyIdentity, readElevatedGrants}),
    json(body: unknown, status = 200) {
      const response = privateJson(body, status);
      for (const [name, {value, options}] of pending) {
        response.cookies.set(name, value, {
          path: '/', httpOnly: true, secure: config.secure, sameSite: 'lax',
          maxAge: options.maxAge, expires: options.expires,
        });
      }
      return response;
    },
  };
}
