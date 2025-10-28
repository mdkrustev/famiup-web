import { useCallback } from "react";
import { htmlToMarkdown, markdownToHtml } from "../../helpers/markdownUtils";
import { getActiveTabs } from "../../helpers/editor";
import { ActiveTabs } from "../../types";

type UseProps = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  setActiveTabs: React.Dispatch<React.SetStateAction<ActiveTabs>>;
  setRichEditorValue: React.Dispatch<React.SetStateAction<string>>;
  setMarkdownValue: React.Dispatch<React.SetStateAction<string>>;
}

export function useHandleInput({
  editorRef,
  setActiveTabs,
  setRichEditorValue,
  setMarkdownValue
}: UseProps) {
  const handleInput = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const editor = editorRef.current;
    if (!editor) return;

    setActiveTabs(getActiveTabs());

    const textContent = editor.innerText.replace(/\u200B/g, "").trim();
    if (textContent === "") {
      setActiveTabs({ b: false, i: false, u: false });
      editor.innerHTML = "";
    }

    const html = editor.innerHTML;
    setRichEditorValue(html);
    setMarkdownValue(htmlToMarkdown(html));
  }, [editorRef, setActiveTabs, setRichEditorValue, setMarkdownValue]);


  const updateMarkdownValue = useCallback((markdown: string) => {
    setMarkdownValue(markdown);
    requestAnimationFrame(() => {
      const editor = editorRef.current;
      if (editor) {
        editor.innerHTML = markdownToHtml(markdown);
      }
    });
  }, [editorRef, setActiveTabs, setRichEditorValue, setMarkdownValue]);

  return { handleInput, updateMarkdownValue };
}
