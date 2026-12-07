import { createOrder } from '@/lib/orders';
import { getCurrentCustomer } from '@/lib/auth';
import { assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { checkoutSchema } from '@/lib/validation';
import { isValidSriLankanMobile, normalizeSriLankanPhone } from '@/lib/phone';

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const input = await readJson(request, checkoutSchema);

    if (input.customerWhatsapp && !isValidSriLankanMobile(input.customerWhatsapp)) {
      return json({ error: 'Please enter a valid Sri Lankan WhatsApp number, for example 077 123 4567.' }, 422);
    }
    if (input.recipientPhone && !normalizeSriLankanPhone(input.recipientPhone) && !/^[+\d][\d\s-]{7,}$/.test(input.recipientPhone)) {
      return json({ error: 'Please check the recipient phone number.' }, 422);
    }

    const customer = await getCurrentCustomer();
    const order = await createOrder(input, customer?.id ?? null);

    return json(
      {
        ok: true,
        orderNumber: order.orderNumber,
        publicToken: order.publicToken,
        total: order.total,
      },
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
