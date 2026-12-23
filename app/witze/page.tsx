import type { Metadata } from 'next';
import Link from 'next/link';
import { getCategoriesWithCounts } from '@/lib/server-data';
import { OG_BASE, SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Alle Witze nach Kategorie',
  description:
    'Alle Witze auf WitzBoard nach Kategorie sortiert: Flachwitze, Wortspiele, schwarzer Humor, Schweizer Witze, witzige Weisheiten und mehr.',
  alternates: { canonical: '/witze' },
  openGraph: {
    ...OG_BASE,
    type: 'website',
    title: 'Alle Witze nach Kategorie',
    description: 'Alle Witze auf WitzBoard nach Kategorie sortiert.',
    url: '/witze',
  },
};

export default async function WitzeOverview() {
  const categories = await getCategoriesWithCounts();
  const total = categories.reduce((a, c) => a + c.count, 0);

  return (
    <main className="max-w-2xl mx-auto px-5 py-6 pb-20">
      <div className="border-b-4 border-ink pb-3 mb-5">
        <Link href="/" className="text-3xl font-black uppercase tracking-tight">
          Witz<span className="text-accent">Board</span>
        </Link>
      </div>

      <h1 className="text-xl font-black uppercase tracking-tight mb-1">
        Alle Witze nach Kategorie
      </h1>
      <p className="text-sm text-gray-600 mb-5">
        {total > 0
          ? `${total} Witze in ${categories.length} Kategorien. Auf der Startseite kannst du sie bewerten, teilen und eigene einreichen.`
          : `Die Witze werden gerade geladen. Schau gleich nochmals vorbei oder geh zur Startseite von ${SITE_NAME}.`}
      </p>

      <ul className="border border-ink bg-white">
        {categories.map((c) => (
          <li key={c.id} className="border-b border-ink last:border-b-0">
            <Link
              href={`/witze/${c.urlSlug}`}
              className="flex justify-between items-baseline px-4 py-3 text-sm hover:bg-gray-100"
            >
              <span className="font-bold">{c.name}</span>
              <span className="text-xs text-gray-500">
                {c.count} {c.count === 1 ? 'Witz' : 'Witze'}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-5 text-xs uppercase tracking-wide">
        <Link href="/" className="underline text-gray-500">
          Zur Startseite
        </Link>
      </p>
    </main>
  );
}
