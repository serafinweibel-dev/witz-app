import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getActiveJokes, getCategories, getCategoryBySlug } from '@/lib/server-data';
import { OG_BASE, jokePath } from '@/lib/site';

export const revalidate = 3600;

type Props = { params: { kategorie: string } };

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ kategorie: c.urlSlug }));
}

async function loadCategory(urlSlug: string) {
  const category = await getCategoryBySlug(urlSlug);
  if (!category) return null;
  const jokes = (await getActiveJokes()).filter((j) => j.category_id === category.id);
  return { category, jokes };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await loadCategory(params.kategorie);
  if (!data) return { title: 'Kategorie nicht gefunden' };
  const { category, jokes } = data;
  const title = `${category.name} – ${jokes.length} Witze`;
  const description = `${jokes.length} Witze aus der Kategorie ${category.name} auf WitzBoard: lesen, bewerten und teilen.`;
  const url = `/witze/${category.urlSlug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...OG_BASE, type: 'website', title, description, url },
  };
}

export default async function CategoryPage({ params }: Props) {
  const data = await loadCategory(params.kategorie);
  if (!data) notFound();
  const { category, jokes } = data;

  return (
    <main className="max-w-2xl mx-auto px-5 py-6 pb-20">
      <div className="border-b-4 border-ink pb-3 mb-5">
        <Link href="/" className="text-3xl font-black uppercase tracking-tight">
          Witz<span className="text-accent">Board</span>
        </Link>
      </div>

      <p className="text-[11px] uppercase tracking-wide text-gray-500 mb-2">
        <Link href="/witze" className="underline">
          Alle Kategorien
        </Link>
      </p>
      <h1 className="text-xl font-black uppercase tracking-tight mb-1">{category.name}</h1>
      <p className="text-sm text-gray-600 mb-5">
        {jokes.length} {jokes.length === 1 ? 'Witz' : 'Witze'} in dieser Kategorie.
      </p>

      {jokes.length === 0 ? (
        <div className="text-center text-gray-500 text-sm py-10">
          In dieser Kategorie gibt es noch keine Witze.
        </div>
      ) : (
        <ol>
          {jokes.map((j) => (
            <li key={j.id} className="border border-ink bg-white p-4 mb-3.5">
              <Link
                href={jokePath(j.id)}
                className="block text-base font-medium leading-snug whitespace-pre-line hover:underline"
              >
                {j.content}
              </Link>
            </li>
          ))}
        </ol>
      )}

      <p className="mt-5 flex gap-4 text-xs uppercase tracking-wide">
        <Link href="/witze" className="underline text-gray-500">
          Alle Kategorien
        </Link>
        <Link href="/" className="underline text-gray-500">
          Witze bewerten
        </Link>
      </p>
    </main>
  );
}
