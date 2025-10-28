import { useCallback } from "react";
import { HandleMention } from "../../types";

type UseProps = {
  editorRef: React.RefObject<HTMLDivElement | null>;
  lastMentionRangeRef: React.RefObject<Range | null>;
}

export function useHandleMention({ editorRef, lastMentionRangeRef }: UseProps) {

  const handleMention = useCallback((handlers: HandleMention) => {
    const editor = editorRef.current;
    if (!editor) return () => { };

    let searchCallback: ((query: string) => void) | null = null;
    let closeCallback: (() => void) | null = null;
    let actionCallback: ((query: string) => void) | null = null;

    handlers({
      onSearch: (cb) => { searchCallback = cb; },
      onClose: (cb) => { closeCallback = cb; },
      onActionKey: (cb) => { actionCallback = cb; },
    });

    const onInput = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp"].includes(event.key)) return;
      if (["ArrowLeft", "ArrowRight", "Escape"].includes(event.key)) {
        closeCallback?.();
        return;
      }

      setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0) return;

        const range = sel.getRangeAt(0);
        const cursorOffset = range.endOffset;
        const containerText = range.startContainer.textContent || "";
        const textBeforeCursor = containerText.slice(0, cursorOffset);
        const atIndex = textBeforeCursor.lastIndexOf("@");

        if (atIndex === -1) {
          closeCallback?.();
          return;
        }

        const afterAt = textBeforeCursor.slice(atIndex + 1);

        // Save mention range (for restoring later when user clicks in dropdown)
        lastMentionRangeRef.current = range.cloneRange();

        if (afterAt === "") searchCallback?.("");
        else if (!/\s/.test(afterAt[0])) searchCallback?.(afterAt);
        else closeCallback?.();
      }, 0);
    };

    const onClick = () => closeCallback?.();

    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        event.stopPropagation();
        event.preventDefault();
        actionCallback?.(event.key);
      }
      if (["Enter", "Tab"].includes(event.key)) {
        if (!event.shiftKey) event.preventDefault();
        actionCallback?.(event.key);
      }
    };

    editor.addEventListener("keyup", onInput);
    editor.addEventListener("keydown", onKeyDown);
    editor.addEventListener("mousedown", onClick);

    return () => {
      editor.removeEventListener("keyup", onInput);
      editor.removeEventListener("keydown", onKeyDown);
      editor.removeEventListener("mousedown", onClick);
    };
  }, [editorRef, lastMentionRangeRef]);

  return { handleMention };
}
