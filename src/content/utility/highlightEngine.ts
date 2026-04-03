export const getTextNodesInRange = (range: Range): Text[] => {
  const nodes: Text[] = [];

  const walker = document.createTreeWalker(
    range.commonAncestorContainer,
    NodeFilter.SHOW_TEXT
  );

  let node: Node | null;

  while ((node = walker.nextNode())) {
    if (!node.nodeValue?.trim()) continue;

    if (range.intersectsNode(node)) {
      nodes.push(node as Text);
    }
  }

  return nodes;
};


export const applyMultiNodeHighlight = (
  range: Range,
  bgColor: string,
  textColor: string,
  highlightId?: string
): HTMLElement[] => {
  const nodes = getTextNodesInRange(range);
  const createdSpans: HTMLElement[] = [];

  nodes.forEach((node) => {
    const text = node.nodeValue;
    if (!text) return;

    const nodeRange = document.createRange();

    const start =
      node === range.startContainer ? range.startOffset : 0;

    const end =
      node === range.endContainer
        ? range.endOffset
        : text.length;

    if (start >= end) return;

    try {
      nodeRange.setStart(node, start);
      nodeRange.setEnd(node, end);

      const span = document.createElement("span");

      if (highlightId) {
        span.dataset.highlightId = highlightId;
      }

      span.className = "browse-click-highlight";

      span.style.backgroundColor = bgColor;
      span.style.color = textColor;
      span.style.padding = "2px 1px";
      span.style.borderRadius = "2px";
      span.style.cursor = "pointer";

      nodeRange.surroundContents(span);

      createdSpans.push(span);

    } catch (e) {
      console.warn("Multi-node highlight failed:", e);
    }
  });

  return createdSpans;
};



export const getCurrentSelectionRange = (): Range | null => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;

  return selection.getRangeAt(0);
};


export const applyHighlightFromSelection = (
  bgColor: string,
  textColor: string,
  highlightId?: string
): HTMLElement[] => {
  const range = getCurrentSelectionRange();
  if (!range) return [];

  return applyMultiNodeHighlight(range, bgColor, textColor, highlightId);
};


export const findAndApplyHighlight = (
  highlight: {
    id: string;
    text: string;
    color: string;
    textColor?: string;
  }
): HTMLElement[] => {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT
  );

  let node: Node | null;

  while ((node = walker.nextNode())) {
    const text = node.nodeValue;
    if (!text) continue;

    const index = text.indexOf(highlight.text);
    if (index === -1) continue;

    try {
      const range = document.createRange();

      range.setStart(node, index);
      range.setEnd(node, index + highlight.text.length);

      return applyMultiNodeHighlight(
        range,
        highlight.color,
        highlight.textColor || "#000",
        highlight.id
      );
    } catch (e) {
      console.warn("Find highlight failed:", e);
    }

    break;
  }

  return [];
};