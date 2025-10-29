import { Tag } from "../types";


/** Updates the active formatting state based on current selection */
export const getActiveTabs = (): { b: boolean; i: boolean; u: boolean } => {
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
export const unwrapTag = (node: HTMLElement, tag: Tag, recursive = false) => {
  if (!node) return;

  if (!recursive) {
    const wrapper = node.closest(tag);
    if (!wrapper) return;

    const parent = wrapper.parentNode!;
    // Move all children out of wrapper
    while (wrapper.firstChild) parent.insertBefore(wrapper.firstChild, wrapper);
    parent.removeChild(wrapper);
    return;
  }

  // Recursive unwrap: remove all nested tags of this type inside node
  const elements: HTMLElement[] = Array.from(node.querySelectorAll(tag));
  const closest = node.closest(tag);
  if (closest && !elements.includes(closest)) elements.push(closest);

  elements.forEach((el) => {
    const parent = el.parentNode!;
    while (el.firstChild) parent.insertBefore(el.firstChild, el);
    parent.removeChild(el);
  });
};


/** Inserts a spacer (zero-width element) to break inherited formatting */
export const insertSpacerAfter = (wrapper: HTMLElement): HTMLSpanElement => {
  const spacer = document.createElement("span");
  spacer.textContent = "\u200B";
  wrapper.parentNode?.insertBefore(spacer, wrapper.nextSibling);
  return spacer;
};


/**
 * Returns all text nodes that are fully or partially inside the given range.
 */
export function getTextNodesInRange(range: Range): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(
    range.commonAncestorContainer,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        const nodeRange = document.createRange();
        nodeRange.selectNodeContents(node);
        // check if node intersects the selection range
        return range.compareBoundaryPoints(Range.END_TO_START, nodeRange) < 0 &&
          range.compareBoundaryPoints(Range.START_TO_END, nodeRange) > 0
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      }
    }
  );

  while (walker.nextNode()) {
    nodes.push(walker.currentNode as Text);
  }

  return nodes;
}

