// Zentrale Konstanten und Helfer, die sowohl im Browser als auch auf dem Server
// verwendet werden (keine Abhaengigkeit zu supabase-js).

export const SITE_URL = 'https://witz-app.vercel.app';
export const SITE_NAME = 'WitzBoard';

// Gemeinsame Open-Graph-Angaben (Seiten ueberschreiben openGraph komplett,
// deshalb muessen Bild und Seitenname jeweils wieder mitgegeben werden)
export const OG_BASE = {
  siteName: SITE_NAME,
  locale: 'de_CH',
  images: [{ url: '/icon-512.png', width: 512, height: 512, alt: SITE_NAME }],
};

// Kategorien, die im Reiter "Witzige Weisheiten" statt unter "Alle Witze" erscheinen
export const WISDOM_CATEGORIES = ['Weisheit', 'Motivationssprüche'];

// URL-Slug deterministisch aus dem Kategorienamen (nicht aus categories.slug)
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function jokePath(id: string): string {
  return `/witz/${id}`;
}

export function categoryPath(name: string): string {
  return `/witze/${slugify(name)}`;
}

// Text auf eine Zeile bringen und auf max Zeichen kuerzen (an Wortgrenze)
export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
}
