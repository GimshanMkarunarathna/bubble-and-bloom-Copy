import { NextResponse } from 'next/server';
import { ZodError, type ZodTypeAny, type z } from 'zod';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export async function readJson<T extends ZodTypeAny>(request: Request, schema: T): Promise<z.output<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, 'Invalid request body.');
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(422, 'Please check the submitted details.', parsed.error.flatten());
  }
  return parsed.data;
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return json({ error: error.message, details: error.details }, error.status);
  }
  if (error instanceof ZodError) {
    return json({ error: 'Please check the submitted details.', details: error.flatten() }, 422);
  }
  console.error('[api]', error);
  return json({ error: 'Something went wrong. Please try again.' }, 500);
}

/**
 * Basic same-origin protection for cookie-authenticated mutations.
 * Requests without an Origin header (server-to-server, curl) are allowed.
 */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return;
  const host = request.headers.get('host');
  const forwardedHost = request.headers.get('x-forwarded-host');
  const allowed = new Set(
    [
      process.env.NEXT_PUBLIC_SITE_URL,
      host ? `http://${host}` : null,
      host ? `https://${host}` : null,
      forwardedHost ? `http://${forwardedHost}` : null,
      forwardedHost ? `https://${forwardedHost}` : null,
    ].filter(Boolean) as string[],
  );
  if (!allowed.has(origin)) {
    throw new ApiError(403, 'Request origin is not allowed.');
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'local';
}
