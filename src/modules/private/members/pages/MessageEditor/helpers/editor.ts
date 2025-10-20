export type Tag = "b" | "i" | "u";

/** Updates the active formatting state based on current selection */
export const getActiveTags = (): { b: boolean; i: boolean; u: boolean } => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return { b: false, i: false, u: false };

  const range = selection.getRangeAt(0);
  let node = range.startContainer;
  if (node.nodeType === Node.TEXT_NODE) node = node.parentElement as HTMLElement;

  return {
    b: !!(node as HTMLElement).closest("b"),
    i: !!(node as HTMLElement).closest("i"),
    u: !!(node as HTMLElement).closest("u"),
  };
};

/** Inserts an empty tag (<b>, <i>, or <u>) for typing mode */
export const insertEmptyTag = (tag: Tag, editor: HTMLDivElement) => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;

  const range = selection.getRangeAt(0);
  range.collapse(true);

  const wrapper = document.createElement(tag);
  const textNode = document.createTextNode("\u200B");
  wrapper.appendChild(textNode);

  range.insertNode(wrapper);

  const newRange = document.createRange();
  newRange.setStart(textNode, 1);
  newRange.collapse(true);

  selection.removeAllRanges();
  selection.addRange(newRange);

  editor.focus();
};

/** Unwraps (removes) a formatting tag */
export const unwrapTag = (node: HTMLElement, tag: Tag) => {
  const wrapper = node.closest(tag);
  if (wrapper) {
    const parent = wrapper.parentNode!;
    while (wrapper.firstChild) parent.insertBefore(wrapper.firstChild, wrapper);
    parent.removeChild(wrapper);
  }
};

/** Inserts a spacer (zero-width element) to break inherited formatting */
export const insertSpacerAfter = (wrapper: HTMLElement): HTMLSpanElement => {
  const spacer = document.createElement("span");
  spacer.textContent = "\u200B";
  wrapper.parentNode?.insertBefore(spacer, wrapper.nextSibling);
  return spacer;
};
