import { useState, useRef, useEffect } from "react"
import { getActiveTabs } from "../helpers/editor"
import { ActiveTabs } from "../types"
import { useToggleTag } from './editor/useToggleTag'
import { useHandleInput } from "./editor/useHandleInput"
import { useSendMessage } from "./editor/useSendMessage"
import { useHandlePasteEvent } from "./events/useHandlePasteEvent"
import { useHandleMention } from "./mentions/useHandleMention"
import { useInsertMentionTag } from "./mentions/useInsertMentionTag"
import { useInsertAllMentionsTags } from "./mentions/useInsertAllMentionsTags"

export function useMessageEditor() {
  const [richEditorValue, setRichEditorValue] = useState("");
  const [markdownValue, setMarkdownValue] = useState("");
  const [activeTabs, setActiveTabs] = useState<ActiveTabs>({
    b: false,
    i: false,
    u: false,
  });

  // position of the last "@" mention trigger
  const lastMentionRangeRef = useRef<Range | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);

  const updateActiveTags = () => {
    const currentActiveTags = getActiveTabs();
    setActiveTabs(currentActiveTags)
  };

  const { toggleTag } = useToggleTag({ editorRef, activeTabs, setActiveTabs, setRichEditorValue, setMarkdownValue })
  const { handleInput, updateMarkdownValue } = useHandleInput({ editorRef, setActiveTabs, setRichEditorValue, setMarkdownValue })
  const { handlePasteEvent } = useHandlePasteEvent({ editorRef, setRichEditorValue, setMarkdownValue })
  const { sendMessage } = useSendMessage({ editorRef })
  const { handleMention } = useHandleMention({ editorRef, lastMentionRangeRef })
  const { insertMentionTag } = useInsertMentionTag({ editorRef, lastMentionRangeRef, setRichEditorValue, setMarkdownValue })
  const { insertMentionsTags } = useInsertAllMentionsTags({ editorRef, lastMentionRangeRef, setRichEditorValue, setMarkdownValue })

  useEffect(() => {
  if (markdownValue === "") {
    // Reset active toolbar buttons
    setActiveTabs({ b: false, i: false, u: false });

    // Ensure editor is empty and formatting context cleared
    const editor = editorRef.current;
    if (editor) {
      // clear innerHTML completely
      editor.innerHTML = "";

      // insert a zero-width space to preserve caret
      const spacer = document.createTextNode("\u200B");
      editor.appendChild(spacer);

      // place caret at start
      const range = document.createRange();
      range.setStart(spacer, 1);
      range.collapse(true);

      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }
}, [markdownValue]);


  useEffect(() => {
   // console.log(activeTabs)
   console.log(editorRef.current?.innerHTML);
  }, [
    richEditorValue
  ])

  return {
    editorRef,
    richEditorValue,
    markdownValue,
    updateMarkdownValue,
    activeTabs,
    toggleTag,
    handleInput,
    handlePasteEvent,
    updateActiveTags,
    sendMessage,
    handleMention,
    insertMentionTag,
    insertMentionsTags
  };
}
