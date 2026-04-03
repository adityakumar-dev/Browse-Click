// background/messageHandler.ts

import { MESSAGE } from "../shared/constant";

import {
  upsertPage,
  getPageByUrl,
  getPageByNormalizedUrl,
  updatePageScroll,
  getHighlightsByUrl,
  addHighlight,
  getNotesByUrl,
  addNote,
  getRemindersByUrl,
  addReminder,
  createHighlightNoteRelation
} from "../db/DBwrite";

import {
  PageInput,
  HighlightInput,
  NoteInput,
  ReminderInput
} from "../db/models";


// -----------------------------
// 🔹 Response Types
// -----------------------------

type Success<T> = {
  success: true;
  data: T;
};

type Failure = {
  success: false;
  error: string;
};

type Response<T> = Success<T> | Failure;

// -----------------------------
// 🔹 Handler
// -----------------------------

export const messageHandler = () => {
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    (async () => {
      try {
        switch (msg.type) {

          // -----------------------------
          // 📄 PAGE VISIT (CORE FLOW)
          // -----------------------------
          case MESSAGE.PAGE_VISIT: {
            const payload = msg.payload as PageInput;

            const page = await upsertPage(payload);

            const [highlights, notes, reminders] = await Promise.all([
              getHighlightsByUrl(payload.url),
              getNotesByUrl(payload.url),
              getRemindersByUrl(payload.url)
            ]);

            const response: Response<any> = {
              success: true,
              data: {
                page,
                highlights,
                notes,
                reminders
              }
            };

            sendResponse(response);
            break;
          }

          // -----------------------------
          // 🖍 SAVE HIGHLIGHT
          // -----------------------------
          case MESSAGE.SAVE_HIGHLIGHT: {
            const payload = msg.payload as HighlightInput;

            const highlight = await addHighlight(payload);

            sendResponse({
              success: true,
              data: highlight
            });
            break;
          }

          // -----------------------------
          // 📝 SAVE NOTE
          // -----------------------------
          case MESSAGE.SAVE_NOTE: {
            const payload = msg.payload as NoteInput;

            const note = await addNote(payload);

            sendResponse({
              success: true,
              data: note
            });
            break;
          }

          // -----------------------------
          // ⏰ SAVE REMINDER
          // -----------------------------
          case MESSAGE.SAVE_REMINDER: {
            const payload = msg.payload as ReminderInput;

            const reminder = await addReminder(payload);

            sendResponse({
              success: true,
              data: reminder
            });
            break;
          }

          // -----------------------------
          // 📦 GET PAGE DATA (manual fetch)
          // -----------------------------
          case MESSAGE.GET_PAGE_DATA: {
            const { url, normalizedUrl } = msg.payload;

            const page = normalizedUrl
              ? await getPageByNormalizedUrl(normalizedUrl)
              : await getPageByUrl(url);

            const [highlights, notes, reminders] = await Promise.all([
              getHighlightsByUrl(url),
              getNotesByUrl(url),
              getRemindersByUrl(url)
            ]);

            sendResponse({
              success: true,
              data: {
                page,
                highlights,
                notes,
                reminders
              }
            });
            break;
          }
          case MESSAGE.SAVE_SCROLL: {
            const { url, normalizedUrl, scrollY, maxScroll } = msg.payload;

            const page = await updatePageScroll(url, scrollY, maxScroll, normalizedUrl);

            if (!page) {
              sendResponse({
                success: false,
                error: "Page not found"
              });
              break;
            }

            sendResponse({ success: true, data: null });
            break;
          }
          case MESSAGE.LINK_HIGHLIGHT_NOTE: {
            const { highlightId, noteId, pageId } = msg.payload;

            const relation = await createHighlightNoteRelation(
              highlightId,
              noteId,
              pageId
            );

            sendResponse({ success: true, data: relation });
            break;
          }

          // -----------------------------
          // ❌ DEFAULT
          // -----------------------------
          default:
            sendResponse({
              success: false,
              error: "Unknown message type"
            });
        }
      } catch (error) {
        console.error("MessageHandler Error:", error);

        sendResponse({
          success: false,
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    })();

    return true; // keep message channel open for async responses
  });
};