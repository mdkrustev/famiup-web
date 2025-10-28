import Toolbar from "./Toolbar";
import { useMessageEditor } from "./useMessageEditor";
import "./message-editor.css";
import { useEffect } from "react";

type MessageEditorProps = {
  onSend?: (html: string, markdown: string) => void;
  onChange?: (html: string, markdown: string) => void;
  onMention?: () => void;
  onSelectMention?: (insertMention: (name: string, id: string) => void) => void;
  externalMarkdown?: string;
};

export default function MessageEditor({
  onSend,
  onChange,
  onMention,
  onSelectMention,
  externalMarkdown,
}: MessageEditorProps) {
  const {
    editorRef,
    activeTags,
    toggleTag,
    handleInput,
    handlePasteEvent,
    updateActiveTags,
    richEditorValue,
    markdownValue,
    updateMarkdownValue,
    sendMessage,
    handleMention,
    insertMentionTag,
  } = useMessageEditor();

  // --- Sync external markdown updates ---
  useEffect(() => {
    if (externalMarkdown !== undefined && externalMarkdown !== markdownValue) {
      updateMarkdownValue(externalMarkdown);
    }
  }, [externalMarkdown]);

  // --- Notify parent when content changes ---
  useEffect(() => {
    onChange?.(markdownValue, richEditorValue);
  }, [richEditorValue, markdownValue, onChange]);

  // --- Handle sending message on Enter ---
  useEffect(() => {
    if (!onSend) return;
    const cleanup = sendMessage((html, markdown) => {
      onSend(markdown, html);
    });
    return cleanup;
  }, [onSend, sendMessage]);

  // --- Handle mention trigger ---
  useEffect(() => {
    if (!onMention) return;
    const cleanup = handleMention(onMention);
    return cleanup;
  }, [onMention, handleMention]);

  useEffect(() => {
  if (!onSelectMention) return;

  // Register only once, when component mounts
  onSelectMention((name: string, id: string) => insertMentionTag(name, id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
