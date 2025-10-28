import Toolbar from "./Toolbar";
import { useMessageEditor } from "./useMessageEditor";
import "./message-editor.css";
import { useEffect } from "react";
import { HandleMention, SelectMention, SelectAllMentions, Mentions } from "./types";

type MessageEditorProps = {
  onSend?: (markdown: string, html: string) => void;
  onChange?: (markdown: string, html: string) => void;
  onMention?: HandleMention
  onSelectMention?: SelectMention;
  onSelectAllMentions?: SelectAllMentions
  externalMarkdown?: string;
  updateMarkdownValue?: (value: string) => void
};

export default function MessageEditor({
  onSend,
  onChange,
  onMention,
  onSelectMention,
  onSelectAllMentions,
  externalMarkdown,

}: MessageEditorProps) {
  const {
    editorRef,
    activeTabs,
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
    insertMentionsTags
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
    onSelectMention((name: string, id: string) => insertMentionTag(name, id));
  }, []);

  useEffect(() => {
    if (!onSelectAllMentions) return;
    onSelectAllMentions((mentions: Mentions[]) => insertMentionsTags(mentions));
  }, []);

  return (
    <div className="me-container">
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
      <Toolbar activeTags={activeTabs} onToggle={toggleTag} />
      {!markdownValue && (<div className="me-placeholder">Geben Sie eine Nachricht ein...</div>)}
    </div>
  );
}