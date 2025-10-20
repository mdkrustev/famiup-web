import Toolbar from "./Toolbar";
import { useMessageEditor } from "./useMessageEditor";
import "./message-editor.css";
import { useEffect } from "react";

type MessageEditorProps = {
  onSend?: (message: string) => void;
  onChage?: (message: string) => void;
  onMention?: () => void;
};

export default function MessageEditor({ onSend, onChage, onMention }: MessageEditorProps) {
  const {
    editorRef,
    activeTags,
    toggleTag,
    handleInput,
    handlePasteEvent,
    updateActiveTags,
    richEditorValue,
    sendMessage,
    handleMention
  } = useMessageEditor();

  useEffect(() => onChage?.(richEditorValue), [richEditorValue]);

  useEffect(() => {
    if (!onSend) return;
    const cleanup = sendMessage(onSend);
    return cleanup;
  }, [onSend, sendMessage]);

  useEffect(() => {
    if (!onMention) return;
    const cleanup = handleMention(onMention);
    return cleanup;
  }, [onMention, handleMention]);

  return (
    <div>
      <div
        ref={editorRef}
        className="message-editor"
        contentEditable
        suppressContentEditableWarning
        onPaste={handlePasteEvent}
        onMouseUp={updateActiveTags}
        onKeyUp={updateActiveTags}
        onInput={handleInput}
        spellCheck={false}
        onContextMenu={(e) => e.preventDefault()}
      />
      <Toolbar activeTags={activeTags} onToggle={toggleTag} />
    </div>

  );
}
