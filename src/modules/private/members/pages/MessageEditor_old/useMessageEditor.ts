import { useState, useRef } from "react";
import { handlePaste } from "./helpers/event";
import {
    getActiveTags,
    insertEmptyTag,
    unwrapTag,
    insertSpacerAfter,
} from "./helpers/editor";
import { htmlToMarkdown, markdownToHtml } from "./helpers/markdownUtils";
import type { Tag } from "./helpers/editor";

export function useMessageEditor() {
    const [richEditorValue, setRichEditorValue] = useState("");
    const [markdownValue, setMarkdownValue] = useState("");
    const [activeTags, setActiveTags] = useState<{ b: boolean; i: boolean; u: boolean }>({
        b: false,
        i: false,
        u: false,
    });

    const editorRef = useRef<HTMLDivElement>(null);

    // --- NEW: store the position (Range) of the last "@" mention trigger
    const lastMentionRangeRef = useRef<Range | null>(null);

    // Update active tag state
    const updateActiveTags = () => {
        setActiveTags(getActiveTags());
    };

    // Toggle formatting tags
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
            setMarkdownValue(htmlToMarkdown(editor.innerHTML));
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

    // Handle user typing and update both HTML and Markdown values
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

        const html = editor.innerHTML;
        setRichEditorValue(html);
        setMarkdownValue(htmlToMarkdown(html));
    };

    // Handle paste event
    const handlePasteEvent = (e: React.ClipboardEvent<HTMLDivElement>) => {
        handlePaste(e);
        setTimeout(() => {
            if (editorRef.current) {
                const html = editorRef.current.innerHTML;
                setRichEditorValue(html);
                setMarkdownValue(htmlToMarkdown(html));
            }
        });
    };

    // Handle send message event
    const sendMessage = (callback: (value: string, markdown: string) => void) => {
        const editor = editorRef.current;
        if (!editor) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                const value = editor.innerText.trim();
                if (!value) return;

                const html = editor.innerHTML;
                const markdown = htmlToMarkdown(html);

                callback(html, markdown);

                editor.innerHTML = "";
                setRichEditorValue("");
                setMarkdownValue("");
                setActiveTags({ b: false, i: false, u: false });
            }
        };

        editor.addEventListener("keydown", handleKeyDown, true);
        return () => editor.removeEventListener("keydown", handleKeyDown, true);
    };

    // Initialize editor content
    const updateMarkdownValue = (markdown: string) => {
        setMarkdownValue(markdown);

        requestAnimationFrame(() => {
            const editor = editorRef.current;
            if (editor) {
                editor.innerHTML = markdownToHtml(markdown);
            }
        });
    };

    // Handle mentions
    const handleMention = (callback: () => void) => {
        const editor = editorRef.current;
        if (!editor) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "@") {
                const selection = window.getSelection();
                if (!selection || selection.rangeCount === 0) return;

                // save current cursor range before calling external popup
                const range = selection.getRangeAt(0).cloneRange();
                lastMentionRangeRef.current = range;

                // trigger external popup
                callback();
            }
        };

        editor.addEventListener("keydown", handleKeyDown);
        return () => editor.removeEventListener("keydown", handleKeyDown);
    };

    const insertMentionTag = (name: string, id: string) => {
        const editor = editorRef.current;
        if (!editor) return;

        // get all text nodes under editor
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, null);
        let targetNode: Text | null = null;
        let atIndex = -1;

        // Find last '@' in all text nodes
        while (walker.nextNode()) {
            const node = walker.currentNode as Text;
            const idx = node.textContent?.lastIndexOf("@") ?? -1;
            if (idx !== -1) {
                targetNode = node;
                atIndex = idx;
            }
        }

        if (!targetNode || atIndex === -1) return;

        const text = targetNode.textContent || "";
        const before = text.slice(0, atIndex);
        const after = text.slice(atIndex + 1); // remove "@"

        // Create the mention tag
        const mentionEl = document.createElement("tag");
        mentionEl.textContent = name;
        mentionEl.setAttribute("data-id", id);
        mentionEl.setAttribute("contenteditable", "false");
        mentionEl.className = "mention-tag";

        const space = document.createTextNode(" ");
        const parent = targetNode.parentNode!;

        // Replace the old text node
        const beforeNode = document.createTextNode(before);
        const afterNode = document.createTextNode(after);

        parent.insertBefore(beforeNode, targetNode);
        parent.insertBefore(mentionEl, targetNode);
        parent.insertBefore(space, targetNode);
        parent.insertBefore(afterNode, targetNode);
        parent.removeChild(targetNode);

        // Move cursor after the inserted space
        const selection = window.getSelection();
        const newRange = document.createRange();
        newRange.setStartAfter(space);
        newRange.collapse(true);
        selection?.removeAllRanges();
        selection?.addRange(newRange);

        // Update internal state
        const newHtml = editor.innerHTML;
        const newMarkdown = htmlToMarkdown(newHtml);
        setRichEditorValue(newHtml);
        setMarkdownValue(newMarkdown);
    };



    return {
        editorRef,
        richEditorValue,
        markdownValue,
        updateMarkdownValue,
        activeTags,
        toggleTag,
        handleInput,
        handlePasteEvent,
        updateActiveTags,
        sendMessage,
        handleMention,
        insertMentionTag
    };
}
