import { prisma } from '@/lib/prisma';
import { checkLoginRate, clearLoginRate, createSession, verifyPassword } from '@/lib/auth';
import { assertSameOrigin, clientIp, errorResponse, json, readJson } from '@/lib/security';
import { loginSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, loginSchema);
    const key = `customer:${input.email}:${clientIp(request)}`;
    if (!checkLoginRate(key)) {
      return json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' }, 429);
    }

    const user = await prisma.user.findFirst({
      where: {
        email: { equals: input.email, mode: 'insensitive' },
        role: 'CUSTOMER',
      },
    });
    if (!user || !user.passwordHash) {
      return json({ error: 'The email or password is incorrect.' }, 401);
    }
    const valid = await verifyPassword(input.password, user.passwordHash);
    if (!valid) return json({ error: 'The email or password is incorrect.' }, 401);

    await createSession(user.id, 'CUSTOMER', input.remember ?? true);
    clearLoginRate(key);
    return json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    return errorResponse(error);
  }
}
