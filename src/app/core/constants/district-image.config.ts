/**
 * Kaynak klasor (duzenleme): src/district-image/
 * Dev/build oncesi public/district-image/ altina kopyalanir (npm run sync:district-images).
 */
export const DISTRICT_IMAGE_SOURCE_DIR = 'src/district-image';
export const DISTRICT_IMAGE_PUBLIC_DIR = 'public/district-image';

/** Tarayicida URL: http://localhost:4200/district-image/uskudar.png */
export const DISTRICT_IMAGE_URL_BASE = 'district-image';

/** Sayfa arka plani (src/district-image/anadolu.jpg) */
export const PAGE_BACKGROUND_IMAGE_FILE = 'anadolu.jpg';
export const PAGE_BACKGROUND_IMAGE_URL = `/${DISTRICT_IMAGE_URL_BASE}/${PAGE_BACKGROUND_IMAGE_FILE}`;

/** slug -> dosya adi (src/district-image altinda) */
export const DISTRICT_IMAGE_FILES: Record<string, string> = {
  kadikoy: 'kadikoy.jpg',
  uskudar: 'uskudar.png',
  umraniye: 'umraniye.jpg',
  atasehir: 'atasehir.jpg',
  beykoz: 'beykoz.jpg',
  kartal: 'kartal.jpg',
  maltepe: 'maltepe.jpg',
  pendik: 'pendik.jpg',
  sultanbeyli: 'sultanbeyli.jpg',
  sancaktepe: 'sancaktepe.jpg',
  tuzla: 'tuzla.jpg',
  cekmekoy: 'cekmekoy.png'
};

export function districtImageUrl(slug: string): string | null {
  const fileName = DISTRICT_IMAGE_FILES[slug];
  if (!fileName) {
    return null;
  }
  return `/${DISTRICT_IMAGE_URL_BASE}/${fileName}`;
}
