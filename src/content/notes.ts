// content/notes.ts


import { MESSAGE } from "../shared/constant";
import { sendMessage } from "./utility/helpers";

let pageId: string | null = null;

(() => {
  pageId = (window as any).__PAGE_ID__;
  if (!pageId) {
    console.error("Missing pageId");
  }
})();
export const createNoteWithRelation = async (
  highlightId: string,
  content: string
) => {
  try {
    const note = await sendMessage<any>(MESSAGE.SAVE_NOTE, {
      pageId,
      url: window.location.href,
      content
    });

    await sendMessage(MESSAGE.LINK_HIGHLIGHT_NOTE, {
      highlightId,
      noteId: note.id,
      pageId
    });

    return note;

  } catch (error) {
    console.error("Note creation failed:", error);
    return null;
  }
};