import { useState, useRef, useEffect } from "react";
import { handlePaste } from "./helpers/event";
import {
    getActiveTags,
    insertEmptyTag,
    unwrapTag,
    insertSpacerAfter,
} from "./helpers/editor";
import type { Tag } from "./helpers/editor";

export function useMessageEditor() {
    const [richEditorValue, setRichEditorValue] = useState("");
    const [activeTags, setActiveTags] = useState<{ b: boolean; i: boolean; u: boolean }>({
        b: false,
        i: false,
        u: false,
    });

    const editorRef = useRef<HTMLDivElement>(null);

    /** Updates the active formatting state */
    const updateActiveTags = () => {
        setActiveTags(getActiveTags());
    };

    /** Toggles style (bold / italic / underline) */
    const toggleTag = (tag: Tag) => {
        const selection = window.getSelection();
        if (!selection) return;

        const editor = editorRef.current;
        if (!editor) return;

        const hasSelection = selection.rangeCount > 0 && !selection.getRangeAt(0).collapsed;

        if (hasSelection) {
            const range = selection.getRangeAt(0);
            let node = range.startContainer;
            if (node.nodeType === Node.TEXT_NODE) node = node.parentElement as HTMLElement;

            const isActive = !!(node as HTMLElement).closest(tag);

            if (isActive) unwrapTag(node as HTMLElement, tag);
            else {
                const wrapper = document.createElement(tag);
                wrapper.appendChild(range.extractContents());
                range.insertNode(wrapper);
            }

            selection.removeAllRanges();
            selection.addRange(range);
            setRichEditorValue(editor.innerHTML);
            updateActiveTags();
        } else {
            const isActive = activeTags[tag];

            if (isActive) {
                const range = selection.getRangeAt(0);
                let node = range.startContainer;
                if (node.nodeType === Node.TEXT_NODE) node = node.parentElement as HTMLElement;

                const wrapper = (node as HTMLElement).closest(tag);
                if (wrapper) {
                    const spacer = insertSpacerAfter(wrapper as HTMLElement);

                    const newRange = document.createRange();
                    newRange.setStart(spacer.firstChild as Node, 1);
                    newRange.collapse(true);

                    selection.removeAllRanges();
                    selection.addRange(newRange);
                    editor.focus();

                    setActiveTags((prev) => ({ ...prev, [tag]: false }));

                    const cleanup = () => {
                        if (spacer.parentNode && spacer.textContent === "\u200B") {
                            spacer.textContent = "";
                        }
                        editor.removeEventListener("input", cleanup);
                    };
                    editor.addEventListener("input", cleanup);
                }
            } else {
                insertEmptyTag(tag, editor);
                setActiveTags((prev) => ({ ...prev, [tag]: true }));
            }
        }
    };

    /** Handles typing and updates formatting state */
    const handleInput = () => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return;
        const editor = editorRef.current;
        if (!editor) return;

        setActiveTags(getActiveTags());

        const textContent = editor.innerText.replace(/\u200B/g, "").trim();
        if (textContent === "") {
            setActiveTags({ b: false, i: false, u: false });
            editor.innerHTML = "";
        }

        setRichEditorValue(editor.innerHTML);
    };

    /** Handles paste safely */
    const handlePasteEvent = (e: React.ClipboardEvent<HTMLDivElement>) => {
        handlePaste(e);
        setTimeout(() => {
            if (editorRef.current) setRichEditorValue(editorRef.current.innerHTML);
        });
    };

    const sendMessage = (callback: (value: string) => void) => {
        const editor = editorRef.current;
        if (!editor) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const value = editor.innerText.trim();
                if (!value) return;
                callback(value); // извикваме callback-а от главния компонент
                editor.innerHTML = "";
                setRichEditorValue("");
                setActiveTags({ b: false, i: false, u: false });
            }
        };

        editor.addEventListener("keydown", handleKeyDown);
        return () => editor.removeEventListener("keydown", handleKeyDown);
    };

    const handleMention = (callback: () => void) => {
        const editor = editorRef.current;
        if (!editor) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "@") {
                callback(); // извикваме onMention
            }
        };

        editor.addEventListener("keydown", handleKeyDown);
        return () => editor.removeEventListener("keydown", handleKeyDown);
    };

    useEffect(() => {
        if (editorRef.current) editorRef.current.innerHTML = richEditorValue;
    }, []);

    return {
        editorRef,
        richEditorValue,
        activeTags,
        toggleTag,
        handleInput,
        handlePasteEvent,
        updateActiveTags,
        sendMessage,
        handleMention
    };
}
