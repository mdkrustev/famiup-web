// Placeholder for line breaks
const LINE_BREAK_PLACEHOLDER = "~nl~";

// Configuration for markdown symbols
const TAGS: Record<string, [string, string]> = {
  b: ["**", "**"],
  i: ["*", "*"],
  u: ["_", "_"],
};

/**
 * Convert HTML to Markdown using DOMParser
 */
export function htmlToMarkdown(html: string): string {
  if (!html) return "";

  // Replace non breaking spaces
  html = html.replace(/&nbsp;/g, " ");

  // Parse the HTML string into a document
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  // Recursive function to traverse the DOM nodes
  const traverse = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || "";
    }

    if (!(node instanceof HTMLElement)) {
      return "";
    }

    const tag = node.tagName.toLowerCase();
    const children = Array.from(node.childNodes).map(traverse).join("");

    switch (tag) {
      case "b":
      case "strong":
        // Handle mentions inside strong tags
        if (node.classList.contains("user-mention")) {
          const id = node.dataset.id || "";
          return `@{${id}|${children}}`;
        }
        return `${TAGS.b[0]}${children}${TAGS.b[1]}`;
      case "i":
      case "em":
        return `${TAGS.i[0]}${children}${TAGS.i[1]}`;
      case "u":
        return `${TAGS.u[0]}${children}${TAGS.u[1]}`;
      case "br":
        return LINE_BREAK_PLACEHOLDER;
      case "a":
        return `[${children}](${node.getAttribute("href") || ""})`;
      case "span":
        return children;
      case "div":
      case "p":
        return `${children}\n`;
      default:
        return children;
    }
  };

  let markdown = traverse(doc.body);

  // Clean up zero width spaces and multiple spaces
  markdown = markdown.replace(/\u200B/g, "");
  markdown = markdown.replace(/\s+/g, " ").trim();

  return markdown;
}

/**
 * Convert Markdown to HTML
 * Mentions are handled exactly as in the original code
 */
export function markdownToHtml(markdown: string): string {
  if (!markdown) return "";

  let result = markdown;

  // Convert mentions to strong tags with data attributes
  result = result.replace(
    /@{(\d+)\|([^}]+)}/g,
    `<strong class="user-mention" data-id="$1" contenteditable="false">$2</strong>`
  );

  // Convert basic markdown tags to HTML tags
  for (const tag in TAGS) {
    const [open, close] = TAGS[tag];
    const regex = new RegExp(`${escapeRegExp(open)}(.*?)${escapeRegExp(close)}`, "g");
    result = result.replace(regex, `<${tag}>$1</${tag}>`);
  }

  // Convert links from [text](url) to <a href="url">text</a>
  result = result.replace(/\[(.*?)\]\(([^)]+)\)/g, `<a href="$2">$1</a>`);

  // Replace line break placeholders with <br>
  result = result.replace(new RegExp(LINE_BREAK_PLACEHOLDER, "g"), "<br>");

  return result.trim();
}

/**
 * Escape special characters for RegExp
 */
function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
