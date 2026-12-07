import { prisma } from '@/lib/prisma';
import { createSession, hashPassword } from '@/lib/auth';
import { assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { registerSchema } from '@/lib/validation';
import { normalizeSriLankanPhone } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, registerSchema);
    const phone = input.phone ? normalizeSriLankanPhone(input.phone) : null;
    if (input.phone && !phone) {
      return json({ error: 'Please enter a valid Sri Lankan mobile number.' }, 422);
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: input.email }, ...(phone ? [{ phone }] : [])] },
    });
    if (existing) {
      return json(
        { error: existing.email === input.email ? 'An account with this email already exists.' : 'This phone number is already in use.' },
        409,
      );
    }

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone,
        passwordHash: await hashPassword(input.password),
        role: 'CUSTOMER',
      },
    });
    await createSession(user.id, 'CUSTOMER', true);
    return json({ ok: true, user: { id: user.id, name: user.name, email: user.email } }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
