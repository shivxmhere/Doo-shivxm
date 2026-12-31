import { NextResponse } from "next/server";

export interface NewsHeadline {
  title: string;
  source: string;
  link: string;
  pubDate: string;
}

const FALLBACK_NEWS: NewsHeadline[] = [
  {
    title: "AI & Tech: Open-weight reasoning models accelerating developer workflows globally",
    source: "Tech Digest",
    link: "https://news.google.com",
    pubDate: "Today",
  },
  {
    title: "Markets: Gold (XAUUSD) & global indices react to central bank rate expectations",
    source: "Market Watch",
    link: "https://news.google.com",
    pubDate: "Today",
  },
  {
    title: "India Tech & Education: AI & Data Science hiring continues strong momentum for CS/DA grads",
    source: "India Brief",
    link: "https://news.google.com",
    pubDate: "Today",
  },
];

function decodeXml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export async function GET() {
  try {
    const res = await fetch(
      "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en",
      { next: { revalidate: 1800 } }
    );
    if (!res.ok) throw new Error("RSS fetch failed");
    const xml = await res.text();

    const items: NewsHeadline[] = [];
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];

    for (const block of itemMatches.slice(0, 7)) {
      const rawTitle =
        block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "";
      const link = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "";
      const pubDate =
        block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
      const source =
        block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "News";

      const cleanTitle = decodeXml(
        rawTitle.replace(/<!\[CDATA\[|\]\]>/g, "").trim()
      );
      if (cleanTitle) {
        items.push({
          title: cleanTitle,
          source: decodeXml(source.trim()),
          link: link.trim(),
          pubDate: pubDate.slice(0, 16),
        });
      }
    }

    return NextResponse.json({
      ok: true,
      headlines: items.length > 0 ? items : FALLBACK_NEWS,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      cachedFallback: true,
      headlines: FALLBACK_NEWS,
    });
  }
}
