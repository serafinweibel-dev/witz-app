import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getJoke } from '@/lib/server-data';
import { OG_BASE, jokePath, truncate } from '@/lib/site';

export const revalidate = 3600;

type Props = { params: { id: string } };

// Keine Seiten beim Build vorerzeugen; sie entstehen beim ersten Aufruf
// und werden danach eine Stunde zwischengespeichert.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const joke = await getJoke(params.id);
  if (!joke) return { title: 'Witz nicht gefunden', robots: { index: false } };
  const title = truncate(joke.content, 60);
  const description = truncate(joke.content, 155);
  const url = jokePath(joke.id);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...OG_BASE,
      type: 'article',
      title,
      description: truncate(joke.content, 200),
      url,
    },
    twitter: { card: 'summary', title, description: truncate(joke.content, 200) },
  };
}

export default async function JokePage({ params }: Props) {
  const joke = await getJoke(params.id);
  if (!joke) notFound();

  return (
    <main className="max-w-2xl mx-auto px-5 py-6 pb-20">
      <div className="border-b-4 border-ink pb-3 mb-5">
        <Link href="/" className="text-3xl font-black uppercase tracking-tight">
          Witz<span className="text-accent">Board</span>
        </Link>
      </div>

      <article className="border border-ink bg-white p-4 mb-5">
        {joke.category && (
          <div className="text-[10px] uppercase tracking-wide text-gray-500 mb-2">
            <Link
              href={`/witze/${joke.category.urlSlug}`}
              className="border border-ink px-1.5 py-0.5 font-bold inline-block"
            >
              {joke.category.name}
            </Link>
          </div>
        )}
        <h1 className="text-lg font-medium leading-snug whitespace-pre-line">{joke.content}</h1>
      </article>

      <Link
        href="/"
        className="inline-block bg-ink text-paper px-4 py-2.5 text-xs font-bold uppercase tracking-wide"
      >
        Mehr Witze
      </Link>

      <p className="mt-5 flex gap-4 flex-wrap text-xs uppercase tracking-wide">
        {joke.category && (
          <Link href={`/witze/${joke.category.urlSlug}`} className="underline text-gray-500">
            Mehr aus {joke.category.name}
          </Link>
        )}
        <Link href="/witze" className="underline text-gray-500">
          Alle Witze nach Kategorie
        </Link>
      </p>
    </main>
  );
}
