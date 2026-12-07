import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/auth';
import { updateSettings } from '@/lib/settings';
import { assertSameOrigin, errorResponse, json, readJson } from '@/lib/security';
import { settingsSchema } from '@/lib/validation';
import {
  inspectImageMetadata,
  readWebsiteImageRegistry,
  sanitizeImageUrl,
  writeWebsiteImageRegistry,
} from '@/lib/website-images';

export async function PATCH(request: Request) {
  try {
    assertSameOrigin(request);
    await requireAdminApi();
    const input = await readJson(request, settingsSchema);
    const settings = await updateSettings(input);

    const cleanLogo = sanitizeImageUrl(settings.logoUrl);
    if (cleanLogo !== null && cleanLogo !== '') {
      const registry = await readWebsiteImageRegistry();
      const meta = await inspectImageMetadata(cleanLogo);
      const nowIso = new Date().toISOString();
      const entry = {
        url: cleanLogo,
        alt: `${settings.brandName} emblem`,
        filename: meta.filename,
        width: meta.width,
        height: meta.height,
        updatedAt: nowIso,
      };
      registry.draft['brand.emblemLogo'] = entry;
      registry.published['brand.emblemLogo'] = { ...entry };
      registry.updatedAt = nowIso;
      registry.publishedAt = nowIso;
      await writeWebsiteImageRegistry(registry);
    }

    revalidatePath('/', 'layout');
    return json({ settings });
  } catch (error) {
    return errorResponse(error);
  }
}

