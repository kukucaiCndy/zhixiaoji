export function resolveFileUrl(path: string | null | undefined, baseUrl?: string): string | null {
  if (!path || path.length === 0) {
    return null;
  }

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const base = baseUrl || process.env.STATIC_BASE_URL || '';

  return `${base}${path}`;
}