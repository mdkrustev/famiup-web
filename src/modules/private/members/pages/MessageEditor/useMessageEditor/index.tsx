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

    console.log('TRACK', currentActiveTags)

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
    if (markdownValue == "")
      setActiveTabs({ b: false, i: false, u: false });
  }, [markdownValue]);


  useEffect(() => {
   // console.log(activeTabs)
  }, [
    activeTabs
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
