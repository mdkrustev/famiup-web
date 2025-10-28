import { useCallback } from "react";
import { htmlToMarkdown } from "../../helpers/markdownUtils";
import {
  getActiveTabs,
  insertEmptyTag,
  //unwrapTag,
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
        let node: any = range.startContainer;
        if (node.nodeType === Node.TEXT_NODE) node = node.parentElement as HTMLElement;

        const wrapper = node.closest(tag);

        if (wrapper && range.compareBoundaryPoints(Range.START_TO_START, createRangeForNode(wrapper)) >= 0 &&
          range.compareBoundaryPoints(Range.END_TO_END, createRangeForNode(wrapper)) <= 0) {
          // --- REMOVE style safely ---
          const parent = wrapper.parentNode!;
          const walker = document.createTreeWalker(wrapper, NodeFilter.SHOW_TEXT);
          const textNodes: Text[] = [];
          while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

          while (wrapper.firstChild) parent.insertBefore(wrapper.firstChild, wrapper);
          parent.removeChild(wrapper);

          if (textNodes.length > 0) {
            const newRange = document.createRange();
            newRange.setStart(textNodes[0], 0);
            const lastNode = textNodes[textNodes.length - 1];
            newRange.setEnd(lastNode, lastNode.textContent?.length || 0);
            selection.removeAllRanges();
            selection.addRange(newRange);
          }

        } else {
          // --- APPLY style ---
          const fragment = range.extractContents();
          const newWrapper = document.createElement(tag);
          newWrapper.appendChild(fragment);
          range.insertNode(newWrapper);

          const newRange = document.createRange();
          newRange.selectNodeContents(newWrapper);
          selection.removeAllRanges();
          selection.addRange(newRange);
        }

        // Update editor & toolbar
        setRichEditorValue(editor.innerHTML);
        setMarkdownValue(htmlToMarkdown(editor.innerHTML));
        setActiveTabs(getActiveTabs());
        return;
      }

      function createRangeForNode(node: Node) {
        const r = document.createRange();
        r.selectNodeContents(node);
        return r;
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
