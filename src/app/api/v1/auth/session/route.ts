import { NextRequest } from 'next/server';
import { readAuthConfig } from '@/server/auth/config';
import { authContext, privateJson } from '@/server/auth/ssr';
import type { PrincipalResolution } from '@/server/auth/principal';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const unavailable = {error: 'auth_unavailable'};
const unauthenticated = {error: 'unauthenticated'};
const invalid = {error: 'invalid_request'};
const MAX_BODY = 8192;

function resolution(result: PrincipalResolution) {
  if (result.kind === 'authenticated') return {body: {principal: result.principal}, status: 200};
  if (result.kind === 'unauthenticated') return {body: unauthenticated, status: 401};
  return {body: unavailable, status: 503};
}

async function readBody(request: NextRequest): Promise<Record<string, unknown> | null> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return null;
  const length = request.headers.get('content-length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BODY)) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch { return null; } finally { reader.releaseLock(); }
}

export async function GET(request: NextRequest) {
  const settings = readAuthConfig(process.env);
  if (settings.kind !== 'ready') return privateJson(unavailable, settings.kind === 'disabled' ? 404 : 503);
  try {
    const context = authContext(request, settings.config);
    const result = resolution(await context.principal());
    return context.json(result.body, result.status);
  } catch { return privateJson(unavailable, 503); }
}

export async function POST(request: NextRequest) {
  const settings = readAuthConfig(process.env);
  if (settings.kind !== 'ready') return privateJson(unavailable, settings.kind === 'disabled' ? 404 : 503);
  if (request.headers.get('origin') !== settings.config.origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    return privateJson({error: 'forbidden_origin'}, 403);
  }
  const body = await readBody(request);
  if (!body) return privateJson(invalid, 400);
  try {
    const context = authContext(request, settings.config);
    if (body.action === 'sign-out') {
      const {error} = await context.client.auth.signOut({scope: 'local'});
      return error ? context.json(unavailable, 503) : context.json({signedOut: true});
    }
    if (body.action !== 'sign-in' || typeof body.email !== 'string' || typeof body.password !== 'string'
      || body.email.length > 320 || !body.email.trim().includes('@') || body.password.length < 1 || body.password.length > 1024) {
      return context.json(invalid, 400);
    }
    const {error} = await context.client.auth.signInWithPassword({email: body.email.trim(), password: body.password});
    if (error) {
      if (error.status === 429) return context.json({error:'try_later'},429);
      return context.json(error.status && error.status < 500 ? unauthenticated : unavailable, error.status && error.status < 500 ? 401 : 503);
    }
    const result = resolution(await context.principal());
    return context.json(result.body, result.status);
  } catch { return privateJson(unavailable, 503); }
}
