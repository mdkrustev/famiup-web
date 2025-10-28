import { useCallback } from "react";
import { htmlToMarkdown } from "../../helpers/markdownUtils";


type UseProps = {editorRef: React.RefObject<HTMLDivElement | null>}

export function useSendMessage({editorRef}: UseProps) {
  
  const sendMessage = useCallback((callback: (value: string, markdown: string) => void) => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const value = editor.innerText.trim();
        if (!value) return;

        const html = editor.innerHTML;
        const markdown = htmlToMarkdown(html);

        callback(markdown, html);
      }
    };

    editor.addEventListener("keydown", handleKeyDown, true);
    return () => editor.removeEventListener("keydown", handleKeyDown, true);
  }, [editorRef])

  return { sendMessage };
}