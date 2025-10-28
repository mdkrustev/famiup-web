import { useCallback } from "react";
import { htmlToMarkdown } from "../../helpers/markdownUtils";
import { handlePaste } from "../../helpers/event";

type UseProps = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  setRichEditorValue: React.Dispatch<React.SetStateAction<string>>;
  setMarkdownValue: React.Dispatch<React.SetStateAction<string>>;
}

export function useHandlePasteEvent({
  editorRef,
  setRichEditorValue,
  setMarkdownValue
}: UseProps) {

  const handlePasteEvent = useCallback(
    (e: React.ClipboardEvent<HTMLDivElement>) => {
      handlePaste(e);
      setTimeout(() => {
        const editor = editorRef.current;
        if (!editor) return;

        const html = editor.innerHTML;
        setRichEditorValue(html);
        setMarkdownValue(htmlToMarkdown(html));
      }, 0);
    },
    [editorRef, setRichEditorValue, setMarkdownValue]
  );

  return { handlePasteEvent };
}
