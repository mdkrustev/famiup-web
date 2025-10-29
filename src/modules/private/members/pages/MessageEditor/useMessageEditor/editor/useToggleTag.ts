import { useCallback } from "react";
import { htmlToMarkdown } from "../../helpers/markdownUtils";
import {
  getActiveTabs,
  insertEmptyTag,
  unwrapTag,
  insertSpacerAfter,
} from "../../helpers/editor";
import { ActiveTabs, Tag } from "../../types";

type UseProps = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  activeTabs: ActiveTabs;
  setActiveTabs: React.Dispatch<React.SetStateAction<ActiveTabs>>;
  setRichEditorValue: React.Dispatch<React.SetStateAction<string>>;
  setMarkdownValue: React.Dispatch<React.SetStateAction<string>>;
};

/**
 * Handles toggling of text formatting tags (bold, italic, underline)
 * inside a contenteditable editor. Keeps toolbar state and selection in sync.
 */
export function useToggleTag({
  editorRef,
  activeTabs,
  setActiveTabs,
  setRichEditorValue,
  setMarkdownValue,
}: UseProps) {
  const toggleTag = useCallback(
    (tag: Tag) => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const editor = editorRef?.current;
      if (!editor) return;

      const range = selection.getRangeAt(0);
      const hasSelection = !range.collapsed;

      // --- CASE 1: Text is selected ---
      if (hasSelection) {
        const range = selection.getRangeAt(0);
        let node = range.startContainer;
        if (node.nodeType === Node.TEXT_NODE)
          node = node.parentElement as HTMLElement;

        const isActive = !!(node as HTMLElement).closest(tag);

        // --- remove formatting ---
        if (isActive) {
          // Backup plain text of selection
          const selectedText = range.toString();

          // Replace selection temporarily with a placeholder span
          const placeholder = document.createElement("span");
          placeholder.textContent = selectedText;
          placeholder.setAttribute("data-selection-marker", "true");
          range.deleteContents();
          range.insertNode(placeholder);

          // Unwrap target tag(s)
          unwrapTag(placeholder, tag, true);

          // Restore selection around the placeholder
          const newRange = document.createRange();
          newRange.selectNodeContents(placeholder);
          selection.removeAllRanges();
          selection.addRange(newRange);

          // Cleanup placeholder but keep text
          const textNode = document.createTextNode(placeholder.textContent || "");
          placeholder.replaceWith(textNode);
          selection.removeAllRanges();
          const finalRange = document.createRange();
          finalRange.selectNodeContents(textNode);
          selection.addRange(finalRange);
        }

        // --- apply formatting ---
        else {
          const fragment = range.extractContents();
          const wrapper = document.createElement(tag);
          wrapper.appendChild(fragment);
          range.insertNode(wrapper);

          const newRange = document.createRange();
          newRange.selectNodeContents(wrapper);
          selection.removeAllRanges();
          selection.addRange(newRange);
        }

        // --- sync state ---
        setRichEditorValue(editor.innerHTML);
        setMarkdownValue(htmlToMarkdown(editor.innerHTML));
        setActiveTabs(getActiveTabs());
        return;
      }


      // --- CASE 2: Only caret (no text selected) ---
      const isActive = activeTabs[tag];

      if (isActive) {
        // Caret inside styled tag -> remove style
        const range = selection.getRangeAt(0);
        let node = range.startContainer;
        if (node.nodeType === Node.TEXT_NODE)
          node = node.parentElement as HTMLElement;

        const wrapper = (node as HTMLElement).closest(tag);
        if (wrapper) {
          const spacer = insertSpacerAfter(wrapper as HTMLElement);

          const newRange = document.createRange();
          newRange.setStart(spacer.firstChild as Node, 1);
          newRange.collapse(true);

          selection.removeAllRanges();
          selection.addRange(newRange);
          editor.focus();

          setActiveTabs((prev) => ({ ...prev, [tag]: false }));

          const cleanup = () => {
            if (spacer.parentNode && spacer.textContent === "\u200B") {
              spacer.textContent = "";
            }
            editor.removeEventListener("input", cleanup);
          };
          editor.addEventListener("input", cleanup);
        }
      } else {
        // Insert empty tag and move caret inside
        insertEmptyTag(tag, editor);
        setActiveTabs((prev) => ({ ...prev, [tag]: true }));
      }
    },
    [editorRef, activeTabs, setActiveTabs, setRichEditorValue, setMarkdownValue]
  );

  return { toggleTag };
}
