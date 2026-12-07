import { requireAdminApi } from '@/lib/auth';
import { createInvoice, updateInvoice } from '@/lib/invoices';
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { invoiceSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdminApi();
    const input = await readJson(request, invoiceSchema);
    const invoice = await createInvoice(input, admin.id);
    return json({ invoice }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    const admin = await requireAdminApi();
    const body = (await request.json().catch(() => null)) as { id?: string } & Record<string, unknown> | null;
    if (!body?.id || typeof body.id !== 'string') throw new ApiError(422, 'Invoice id is required.');
    const input = invoiceSchema.parse(body);
    const invoice = await updateInvoice(body.id, input, admin.id);
    return json({ invoice });
  } catch (error) {
    return errorResponse(error);
  }
}
