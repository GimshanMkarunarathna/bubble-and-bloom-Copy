function normalizeCandidate(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let trimmed = raw.trim().replace(/^['"]+|['"]+$/g, '');
  if (!trimmed) return null;
  if (!/^https?:\/\//i.test(trimmed)) {
    const scheme = /^(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed) ? 'http://' : 'https://';
    trimmed = `${scheme}${trimmed}`;
  }
  try {
    return new URL(trimmed).origin;
  } catch {
    return null;
  }
}

export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
    process.env.APP_URL,
  ];
  for (const candidate of candidates) {
    const normalized = normalizeCandidate(candidate);
    if (normalized) return normalized;
  }
  return 'http://localhost:3000';
}

export function getConfiguredOrigins(): string[] {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_URL,
    process.env.APP_URL,
  ];
  const origins: string[] = [];
  for (const candidate of candidates) {
    const normalized = normalizeCandidate(candidate);
    if (normalized) origins.push(normalized);
  }
  return origins;
}
