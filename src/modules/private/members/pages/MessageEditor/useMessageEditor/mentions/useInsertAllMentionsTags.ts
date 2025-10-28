import { useCallback } from "react";
import { htmlToMarkdown } from "../../helpers/markdownUtils";
import { Mentions } from "../../types";

type UseProps = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  lastMentionRangeRef: React.RefObject<Range | null>;
  setRichEditorValue: React.Dispatch<React.SetStateAction<string>>;
  setMarkdownValue: React.Dispatch<React.SetStateAction<string>>;
}

export function useInsertAllMentionsTags({ editorRef, lastMentionRangeRef, setRichEditorValue, setMarkdownValue }: UseProps) {

  const insertMentionsTags = useCallback((mentions: Mentions[]) => {
    const editor = editorRef.current;
    if (!editor || mentions.length === 0) return;

    const range = lastMentionRangeRef.current;
    if (!range) return;

    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);

    const container = range.startContainer;
    const text = container.textContent || "";

    // Find the last continuous word before caret that starts with "@al"
    const beforeCaret = text.slice(0, range.startOffset);
    const match = beforeCaret.match(/@al[^\s]*$/i);
    if (!match) return;

    const startOffset = beforeCaret.length - match[0].length;

    // Adjust range to select the "@al..." word
    range.setStart(container, startOffset);
    range.setEnd(container, range.startOffset + match[0].length);

    // Remove the "@al..." trigger
    range.deleteContents();

    // --- Insert all mention tags ---
    mentions.forEach((m, i) => {
      const mentionEl = document.createElement("strong");
      mentionEl.className = "user-mention";
      mentionEl.setAttribute("data-id", m.id);
      mentionEl.setAttribute("contenteditable", "false");
      mentionEl.textContent = m.name;

      range.insertNode(mentionEl);

      // Move range after inserted mention
      range.setStartAfter(mentionEl);
      range.collapse(true);

      // Add a space after each mention
      if (i < mentions.length - 1) {
        const space = document.createTextNode(" ");
        mentionEl.after(space);
        range.setStartAfter(space);
        range.collapse(true);
      }
    });

    // --- Insert a final space for easier typing ---
    const finalSpace = document.createTextNode(" ");
    range.insertNode(finalSpace);
    range.setStartAfter(finalSpace);
    range.collapse(true);

    sel?.removeAllRanges();
    sel?.addRange(range);

    // --- Update editor state ---
    setRichEditorValue(editor.innerHTML);
    setMarkdownValue(htmlToMarkdown(editor.innerHTML));

    lastMentionRangeRef.current = null;
  }, [editorRef, lastMentionRangeRef, setRichEditorValue, setMarkdownValue])

  return { insertMentionsTags }
}
