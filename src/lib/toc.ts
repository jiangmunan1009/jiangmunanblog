export type TocItem = {
  id: string;
  text: string;
  depth: 2 | 3;
};

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
};

function decodeEntities(text: string): string {
  return text.replace(/&[a-z#0-9]+;/gi, (match) => ENTITIES[match] ?? match);
}

export function extractToc(html: string): TocItem[] {
  const items: TocItem[] = [];
  const headingPattern = /<h([23])\b[^>]*?\bid="([^"]+)"[^>]*?>([\s\S]*?)<\/h\1>/g;

  let match: RegExpExecArray | null;
  while ((match = headingPattern.exec(html)) !== null) {
    const depth = Number(match[1]) as 2 | 3;
    const id = match[2];
    const text = decodeEntities(match[3].replace(/<[^>]+>/g, '')).trim();
    if (text) {
      items.push({ id, text, depth });
    }
  }

  return items;
}
