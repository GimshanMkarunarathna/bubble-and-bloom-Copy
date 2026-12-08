import { prisma } from '@/lib/prisma';
import { checkLoginRate, clearLoginRate, createSession, verifyPassword } from '@/lib/auth';
import { assertSameOrigin, clientIp, errorResponse, json, readJson } from '@/lib/security';
import { loginSchema } from '@/lib/validation';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function isDatabaseUnavailable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  if (e.message?.includes('Database is not configured')) return true;
  if (e.code && ['P1001', 'P1002', 'P1003', 'P1010', 'P1013', 'P1017'].includes(e.code)) return true;
  const message = e.message || '';
  return (
    message.includes("Can't reach database server") ||
    message.includes('Connection refused') ||
    message.includes('Connection terminated')
  );
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, loginSchema);
    const key = `admin:${input.email}:${clientIp(request)}`;
    if (!checkLoginRate(key, 6)) {
      return json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' }, 429);
    }

    // Emails are normalised to lowercase on input; older records may not be.
    const user =
      (await prisma.user.findUnique({ where: { email: input.email } })) ??
      (await prisma.user.findFirst({
        where: { email: { equals: input.email, mode: 'insensitive' } },
      }));

    if (!user || !user.passwordHash || user.role !== 'ADMIN') {
      return json({ error: 'The email or password is incorrect.' }, 401);
    }
    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) return json({ error: 'The email or password is incorrect.' }, 401);

    try {
      await createSession(user.id, 'ADMIN', false);
    } catch (error) {
      console.error('[admin-login] Could not create the database session:', error);
      return json(
        { error: 'Could not start a secure session. Please try again in a moment.' },
        503,
      );
    }

    clearLoginRate(key);
    return json({ ok: true, user: { id: user.id, name: user.name } });
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      console.error('[admin-login] Database unavailable:', error);
      return json(
        {
          error:
            'The studio database is unavailable, so a persistent admin session cannot be created. Please try again later.',
        },
        503,
      );
    }
    return errorResponse(error);
  }
}
