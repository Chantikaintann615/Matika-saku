const bundledImages = {
  ...import.meta.glob<string>('../assets/images/*', {
    eager: true,
    import: 'default',
    query: '?url',
  }),
  ...import.meta.glob<string>('../src/assets/images/*', {
    eager: true,
    import: 'default',
    query: '?url',
  }),
};

export const PROFILE_PHOTO_ASSETS = Object.entries(bundledImages)
  .filter(([path]) => /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(path))
  .map(([path, url]) => ({
    value: path.replace(/^\.\.\/(?:src\/)?/, ''),
    label: path.split('/').pop() ?? path,
    url,
  }))
  .sort((a, b) => a.label.localeCompare(b.label));

export function resolveProfilePhoto(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(trimmed) && trimmed.length <= 450_000) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
    } catch {
      return null;
    }
  }

  const normalized = trimmed.replace(/\\/g, '/').replace(/^\/?src\//, '').replace(/^\//, '');
  const filename = normalized.split('/').pop();
  const asset = PROFILE_PHOTO_ASSETS.find(
    (item) => item.value === normalized || item.label === filename
  );
  return asset?.url ?? null;
}
