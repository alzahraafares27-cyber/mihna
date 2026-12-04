export type ExtractedResourceContent = {
  title: string | null;
  description: string | null;
  headings: string[];
  text: string;
};

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) => {
      const number = Number(code);
      return Number.isFinite(number) && number <= 0x10ffff
        ? String.fromCodePoint(number)
        : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => {
      const number = Number.parseInt(code, 16);
      return Number.isFinite(number) && number <= 0x10ffff
        ? String.fromCodePoint(number)
        : "";
    });
}

function cleanText(value: string): string {
  return decodeHtmlEntities(value)
    .replace(/\s+/g, " ")
    .trim();
}

function extractTagContent(
  html: string,
  tag: string
): string | null {
  const expression = new RegExp(
    `<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}\\s*>`,
    "i"
  );

  const match = html.match(expression);

  return match?.[1]
    ? cleanText(match[1].replace(/<[^>]+>/g, " "))
    : null;
}

function extractMetaDescription(html: string): string | null {
  const match = html.match(
    /<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i
  );

  if (match?.[1]) {
    return cleanText(match[1]);
  }

  const reverseMatch = html.match(
    /<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i
  );

  return reverseMatch?.[1]
    ? cleanText(reverseMatch[1])
    : null;
}

function extractHeadings(html: string): string[] {
  const headings: string[] = [];
  const expression = /<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]\s*>/gi;

  for (const match of html.matchAll(expression)) {
    const heading = cleanText(
      match[1].replace(/<[^>]+>/g, " ")
    );

    if (heading && !headings.includes(heading)) {
      headings.push(heading);
    }

    if (headings.length >= 40) {
      break;
    }
  }

  return headings;
}

export function extractHtmlResourceContent(
  html: string
): ExtractedResourceContent {
  const title = extractTagContent(html, "title");
  const description = extractMetaDescription(html);
  const headings = extractHeadings(html);

  const withoutNonContent = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(
      /<(script|style|noscript|svg|template|iframe|canvas)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      " "
    )
    .replace(
      /<(nav|footer|header)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      " "
    )
    .replace(/<[^>]+>/g, " ");

  const text = cleanText(withoutNonContent).slice(0, 100_000);

  return {
    title,
    description,
    headings,
    text,
  };
}