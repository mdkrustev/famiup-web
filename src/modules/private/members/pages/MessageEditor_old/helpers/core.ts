export const extractTextFromHtml = (html: string): string => {

  const anchorRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
  const anchors: string[] = [];

  html = html.replace(anchorRegex, (_, href, text) => {
    const placeholder = `__ANCHOR_PLACEHOLDER_${anchors.length}__`;
    anchors.push(`<a href="${href}">${text.trim()}</a>`);
    return placeholder;
  });

  html = html.replace(/<\/?[^>]+>/g, "");

  anchors.forEach((anchor, index) => {
    html = html.replace(`__ANCHOR_PLACEHOLDER_${index}__`, anchor);
  });

  return html.trim();
};