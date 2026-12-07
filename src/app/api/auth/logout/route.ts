import { destroySession } from '@/lib/auth';
import { assertSameOrigin, errorResponse, json } from '@/lib/security';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await destroySession('CUSTOMER');
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
