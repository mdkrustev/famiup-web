import { extractTextFromHtml } from "./core";

export const handlePaste = (event: React.ClipboardEvent<HTMLElement>) => {

  event.preventDefault();

  const html = event.clipboardData.getData("text/html");
  const text = event.clipboardData.getData("text/plain");
  const content = html ? extractTextFromHtml(html) : text;

  if (!content) return;

  const editor = event.currentTarget;
  editor.focus();

  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;

  const range = selection.getRangeAt(0);
  range.deleteContents();

  const temp = document.createElement("div");
  temp.innerHTML = content;

  const frag = document.createDocumentFragment();
  let lastNode: ChildNode | null = null;
  while (temp.firstChild) {
    lastNode = frag.appendChild(temp.firstChild);
  }

  range.insertNode(frag);

  if (lastNode) {
    const newRange = document.createRange();
    newRange.setStartAfter(lastNode);
    newRange.collapse(true);
    selection.removeAllRanges();
    selection.addRange(newRange);
  }
}