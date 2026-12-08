import { randomBytes, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import type { Role, SessionScope } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/security';

const COOKIE_NAME: Record<SessionScope, string> = {
  CUSTOMER: 'bb_session',
  ADMIN: 'bb_admin',
};

const SCOPE_TTL: Record<SessionScope, number> = {
  CUSTOMER: 1000 * 60 * 60 * 24 * 30,
  ADMIN: 1000 * 60 * 60 * 8,
};

/**
 * Cookie security is evaluated at request time (not module load) so preview and
 * production deployments can differ. On Vercel every deployment is HTTPS.
 * COOKIE_SECURE can override this for unusual local proxy setups.
 */
function useSecureCookies(): boolean {
  const override = process.env.COOKIE_SECURE;
  if (override === 'true') return true;
  if (override === 'false') return false;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
  return siteUrl.startsWith('https://') || process.env.VERCEL === '1';
}

export type SessionUser = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  role: Role;
  passwordHash: string | null;
};

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, scope: SessionScope, remember = true) {
  const token = randomBytes(32).toString('base64url');
  const ttl = scope === 'ADMIN' ? SCOPE_TTL.ADMIN : remember ? SCOPE_TTL.CUSTOMER : 1000 * 60 * 60 * 24;
  const expiresAt = new Date(Date.now() + ttl);
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, scope, expiresAt },
  });
  const store = await cookies();
  store.set(COOKIE_NAME[scope], token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: useSecureCookies(),
    path: '/',
    expires: expiresAt,
  });
}

export async function destroySession(scope: SessionScope) {
  const store = await cookies();
  const token = store.get(COOKIE_NAME[scope])?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(COOKIE_NAME[scope]);
}

export async function getSessionUser(scope: SessionScope): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME[scope])?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.scope !== scope) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }
  if (scope === 'ADMIN' && session.user.role !== 'ADMIN') return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    phone: session.user.phone,
    whatsapp: session.user.whatsapp,
    role: session.user.role,
    passwordHash: session.user.passwordHash,
  };
}

export async function getCurrentCustomer() {
  return getSessionUser('CUSTOMER');
}

export async function getCurrentAdmin() {
  return getSessionUser('ADMIN');
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect('/admin/login');
  return admin;
}

export async function requireAdminApi() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new ApiError(401, 'Admin authentication required.');
  return admin;
}

export async function requireCustomer(next?: string) {
  const customer = await getCurrentCustomer();
  if (!customer) {
    const target = next ? `?next=${encodeURIComponent(next)}` : '';
    redirect(`/account/login${target}`);
  }
  return customer;
}

/** Simple in-memory login throttle. Replace with a shared store in multi-instance deployments. */
const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginRate(key: string, limit = 8, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  if (entry.count > limit) return false;
  return true;
}

export function clearLoginRate(key: string) {
  attempts.delete(key);
}
