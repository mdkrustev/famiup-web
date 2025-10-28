import { useCallback } from "react";
import { htmlToMarkdown } from "../../helpers/markdownUtils";

type UseProps = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  lastMentionRangeRef: React.RefObject<Range | null>;
  setRichEditorValue: React.Dispatch<React.SetStateAction<string>>;
  setMarkdownValue: React.Dispatch<React.SetStateAction<string>>;
}

export function useInsertMentionTag({
  editorRef,
  lastMentionRangeRef,
  setRichEditorValue,
  setMarkdownValue
}: UseProps) {

  const insertMentionTag = useCallback((name: string, id: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    const range = lastMentionRangeRef.current;
    if (!range) return;

    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);

    // Remove the "@" and whatever comes after (until caret)
    range.setStart(range.startContainer, Math.max(0, range.startOffset - 1));
    const textBefore = range.startContainer.textContent || "";
    const atIndex = textBefore.lastIndexOf("@");
    if (atIndex !== -1) {
      range.setStart(range.startContainer, atIndex);
    }

    // Create mention node
    const mentionEl = document.createElement("strong");
    mentionEl.className = "user-mention";
    mentionEl.setAttribute("data-id", id);
    mentionEl.setAttribute("contenteditable", "false");
    mentionEl.textContent = name;

    // Replace @word with mention node
    range.deleteContents();
    range.insertNode(mentionEl);

    // Insert a space after mention for easier typing
    const space = document.createTextNode(" ");
    mentionEl.after(space);

    // Move caret after the space
    const newRange = document.createRange();
    newRange.setStartAfter(space);
    newRange.collapse(true);
    sel?.removeAllRanges();
    sel?.addRange(newRange);

    // Update HTML + Markdown
    setRichEditorValue(editor.innerHTML);
    setMarkdownValue(htmlToMarkdown(editor.innerHTML));

    // Reset saved mention range
    lastMentionRangeRef.current = null;
  }, [editorRef, lastMentionRangeRef, setRichEditorValue, setMarkdownValue]);

  return { insertMentionTag };
}
