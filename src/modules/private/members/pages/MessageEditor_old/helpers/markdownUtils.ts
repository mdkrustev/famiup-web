
const LINE_BREAK_PLACEHOLDER = "~nl~"; // placeholder for <br>

// configuration for markdown symbols
const TAGS: Record<string, [string, string]> = {
  b: ["**", "**"],
  i: ["*", "*"],
  u: ["_", "_"],
};

export function htmlToMarkdown(html: string): string {
  if (!html) return "";

  let result = html;

  // entities
  result = result.replace(/&nbsp;/g, " ");

  // line breaks
  result = result.replace(/<br\s*\/?>/gi, LINE_BREAK_PLACEHOLDER);

  // tags
  for (const tag in TAGS) {
    const [open, close] = TAGS[tag];
    const regex = new RegExp(`<${tag}[^>]*>(.*?)<\/${tag}>`, "gi");
    result = result.replace(regex, `${open}$1${close}`);
  }

  // links
  result = result.replace(
    /<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi,
    "[$2]($1)"
  );

  // remove spans
  result = result.replace(/<\/?span[^>]*>/gi, "");

  // cleanup
  result = result.replace(/\u200B/g, "");
  result = result.replace(/\s+/g, " ");

  return result.trim();
}

export function markdownToHtml(markdown: string): string {
  if (!markdown) return "";

  let result = markdown;

  // tags
  for (const tag in TAGS) {
    const [open, close] = TAGS[tag];
    const regex = new RegExp(`${escapeRegExp(open)}(.*?)${escapeRegExp(close)}`, "g");
    result = result.replace(regex, `<${tag}>$1</${tag}>`);
  }

  // links
  result = result.replace(/\[(.*?)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

  // line breaks
  result = result.replace(new RegExp(LINE_BREAK_PLACEHOLDER, "g"), "<br>");

  return result.trim();
}

// helper to escape special regex characters
function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
