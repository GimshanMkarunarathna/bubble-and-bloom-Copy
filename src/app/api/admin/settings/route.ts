import { requireAdminApi } from '@/lib/auth';
import { updateSettings } from '@/lib/settings';
import { assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { settingsSchema } from '@/lib/validation';

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, settingsSchema);
    const settings = await updateSettings(input);
    return json({ settings });
  } catch (error) {
    return errorResponse(error);
  }
}
