// content/highlight.ts

import { MESSAGE } from "../shared/constant";
import { sendMessage } from "./utility/helpers";
import { getEffectiveTextColor } from "./utility/autoColor";
import { Highlight } from "../db/models";

// ============================================
// 🧠 Active DOM Tracking
// ============================================

let activeHighlights: Map<string, HTMLElement[]> = new Map();

// ============================================
// 🔹 Selection Data Extractor
// ============================================

export const getSelectionData = () => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;

  const range = selection.getRangeAt(0);
  const text = selection.toString().trim();
  if (!text) return null;

  const containerText = range.startContainer.textContent || "";

  return {
    text,
    contextBefore: containerText.slice(
      Math.max(0, range.startOffset - 30),
      range.startOffset
    ),
    contextAfter: containerText.slice(
      range.endOffset,
      range.endOffset + 30
    ),
    selectionStart: range.startOffset,
    selectionEnd: range.endOffset
  };
};

// ============================================
// 🔹 Render Highlights
// ============================================

export const renderHighlights = (highlights: Highlight[]) => {
  highlights.forEach((h) => {
    try {
      applyHighlight(h);
    } catch (e) {
      console.warn("Highlight failed:", h.id, e);
    }
  });
};

// ============================================
// 🔹 Apply Highlight to DOM
// ============================================

export const applyHighlight = (highlight: Highlight) => {
  const targetText = highlight.text.trim();
  if (!targetText) return;

  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT
  );

  let node: Node | null;

  while ((node = walker.nextNode())) {
    const text = node.nodeValue;
    if (!text) continue;

    let index = text.indexOf(targetText);
    if (index === -1) continue;

    try {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + targetText.length);

      const span = document.createElement("span");
      span.dataset.highlightId = highlight.id;
      span.className = "browse-click-highlight";

      const textColor = highlight.textColor || getEffectiveTextColor({
        color: highlight.color,
        textColor: undefined
      } as any);

      span.style.backgroundColor = highlight.color || "#ffff00";
      span.style.color = textColor;
      span.style.padding = "2px 1px";
      span.style.borderRadius = "2px";
      span.style.cursor = "pointer";

      range.surroundContents(span);

      // Track DOM nodes
      if (!activeHighlights.has(highlight.id)) {
        activeHighlights.set(highlight.id, []);
      }
      activeHighlights.get(highlight.id)!.push(span);
      span.addEventListener("click", () => {
  window.dispatchEvent(
    new CustomEvent("OPEN_PANEL", {
      detail: {
        highlightId: highlight.id,
        highlight
      }
    })
  );
});
    } catch (err) {
      console.warn("Range wrap failed:", err);
    }

    break; // MVP: first match
  }
};

// ============================================
// 🔹 Remove Highlight
// ============================================

export const removeHighlight = (highlightId: string) => {
  const elements = activeHighlights.get(highlightId) || [];

  elements.forEach((el) => {
    const parent = el.parentNode;
    if (!parent) return;

    while (el.firstChild) {
      parent.insertBefore(el.firstChild, el);
    }

    parent.removeChild(el);
  });

  activeHighlights.delete(highlightId);
};

// ============================================
// 🔹 Update Highlight Color
// ============================================

export const updateHighlightColor = (
  highlightId: string,
  newColor: string,
  newTextColor?: string
) => {
  const elements = activeHighlights.get(highlightId) || [];

  elements.forEach((el) => {
    el.style.backgroundColor = newColor;
    if (newTextColor) el.style.color = newTextColor;
  });
};

// ============================================
// 🔹 Clear All Highlights
// ============================================

export const clearAllHighlights = () => {
  activeHighlights.forEach((_, id) => removeHighlight(id));
  activeHighlights.clear();
};

// ============================================
// 🔹 Save Highlight (MAIN PIPELINE)
// ============================================

export const saveHighlight = async (
  data: ReturnType<typeof getSelectionData>,
  bgColor: string,
  textColor?: string
): Promise<Highlight | null> => {
  if (!data) return null;

  try {
    const finalTextColor =
      textColor ||
      getEffectiveTextColor({
        color: bgColor,
        textColor: undefined
      } as any);

    const highlight = await sendMessage<Highlight>(
      MESSAGE.SAVE_HIGHLIGHT,
      {
        ...data,
        url: window.location.href,
        pageId: (window as any).__PAGE_ID__,
        color: bgColor,
        textColor: finalTextColor
      }
    );

    return highlight;

  } catch (error) {
    console.error("Save highlight failed:", error);
    return null;
  }
};