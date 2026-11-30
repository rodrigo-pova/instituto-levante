import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const uploadedAssets = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/uploads/**/*.{jpg,jpeg,png,webp,avif,gif,svg}',
  { eager: true },
);

/**
 * Maps a CMS public path (e.g. "/uploads/hero-beach-volleyball.jpg")
 * to its imported Astro ImageMetadata in src/assets/uploads/ when available.
 */
export function resolveUploadedAsset(src?: string): ImageMetadata | undefined {
  if (!src) return undefined;
  const clean = src.trim();
  if (!clean) return undefined;

  let key: string | undefined;
  if (clean.startsWith('/uploads/')) {
    key = `/src/assets${clean}`;
  } else if (clean.startsWith('uploads/')) {
    key = `/src/assets/${clean}`;
  } else if (clean.startsWith('/src/assets/uploads/')) {
    key = clean;
  } else if (clean.startsWith('src/assets/uploads/')) {
    key = `/${clean}`;
  }

  if (!key) return undefined;
  return uploadedAssets[key]?.default;
}

/**
 * Resolves an OpenGraph / Twitter image path to a full absolute URL,
 * generating a 1200px JPEG via sharp when backed by src/assets/uploads/.
 */
export async function resolveOgImageUrl(
  src: string,
  siteUrl: URL,
): Promise<string> {
  const asset = resolveUploadedAsset(src);
  if (!asset) {
    return new URL(src, siteUrl).toString();
  }
  if (asset.format === 'svg') {
    return new URL(asset.src, siteUrl).toString();
  }
  const optimized = await getImage({
    src: asset,
    width: Math.min(asset.width, 1200),
    format: 'jpg',
    quality: 82,
  });
  return new URL(optimized.src, siteUrl).toString();
}
