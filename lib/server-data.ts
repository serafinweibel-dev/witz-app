// Serverseitiger Datenzugriff fuer die SEO-Seiten (/witze, /witz/[id], Sitemap).
// Liest direkt ueber die Supabase-REST-API mit dem oeffentlichen Key, ohne supabase-js.

import { slugify } from './site';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const REVALIDATE_SECONDS = 3600;
const PAGE_SIZE = 1000;
const ACTIVE_FILTER = 'status=not.in.(duplicate_deactivated,flagged)';

export type PublicJoke = {
  id: string;
  content: string;
  category_id: string | null;
  created_at: string;
};

export type PublicCategory = {
  id: string;
  name: string;
  urlSlug: string;
};

async function restFetch(query: string): Promise<Response> {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error('Supabase-Umgebungsvariablen fehlen');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${query}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!res.ok) throw new Error(`Supabase antwortet mit ${res.status}`);
  return res;
}

// Holt alle Zeilen seitenweise (PostgREST liefert maximal 1000 pro Anfrage)
async function fetchAllRows<T>(query: string): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const res = await restFetch(`${query}&limit=${PAGE_SIZE}&offset=${offset}`);
    const page = (await res.json()) as T[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return rows;
}

// Alle aktiven Witze, neueste zuerst. Bei einem Fehler: leere Liste (Build bricht nicht ab).
export async function getActiveJokes(): Promise<PublicJoke[]> {
  try {
    return await fetchAllRows<PublicJoke>(
      `jokes?select=id,content,category_id,created_at&${ACTIVE_FILTER}&order=created_at.desc,id.asc`
    );
  } catch (e) {
    console.error('Witze konnten nicht geladen werden:', e);
    return [];
  }
}

export async function getCategories(): Promise<PublicCategory[]> {
  try {
    const rows = await fetchAllRows<{ id: string; name: string }>(
      'categories?select=id,name&order=name.asc'
    );
    return rows.map((c) => ({ id: c.id, name: c.name, urlSlug: slugify(c.name) }));
  } catch (e) {
    console.error('Kategorien konnten nicht geladen werden:', e);
    return [];
  }
}

// Kategorien mit Anzahl aktiver Witze (nur Kategorien mit mindestens einem Witz)
export async function getCategoriesWithCounts(): Promise<
  (PublicCategory & { count: number })[]
> {
  const [categories, jokes] = await Promise.all([getCategories(), getActiveJokes()]);
  const counts: Record<string, number> = {};
  jokes.forEach((j) => {
    if (j.category_id) counts[j.category_id] = (counts[j.category_id] || 0) + 1;
  });
  return categories
    .map((c) => ({ ...c, count: counts[c.id] || 0 }))
    .filter((c) => c.count > 0);
}

export async function getCategoryBySlug(urlSlug: string): Promise<PublicCategory | null> {
  const categories = await getCategories();
  return categories.find((c) => c.urlSlug === urlSlug) || null;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Einzelner aktiver Witz. null = gibt es nicht oder ist deaktiviert.
// Ein Verbindungsfehler wird bewusst weitergeworfen, damit ein kurzer Ausfall
// nicht als "nicht gefunden" zwischengespeichert wird.
export async function getJoke(
  id: string
): Promise<(PublicJoke & { category: PublicCategory | null }) | null> {
  if (!UUID_RE.test(id)) return null;
  const res = await restFetch(
    `jokes?select=id,content,category_id,created_at,categories(id,name)&id=eq.${id}&${ACTIVE_FILTER}&limit=1`
  );
  const rows = (await res.json()) as (PublicJoke & {
    categories: { id: string; name: string } | null;
  })[];
  const row = rows[0];
  if (!row) return null;
  const { categories, ...joke } = row;
  return {
    ...joke,
    category: categories
      ? { id: categories.id, name: categories.name, urlSlug: slugify(categories.name) }
      : null,
  };
}
