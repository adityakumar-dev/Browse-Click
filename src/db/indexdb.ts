import { DB_CONFIG, STORES, INDEXES } from "./constant";
let dbInstance: IDBDatabase | null = null;

export const openDB = (): Promise<IDBDatabase> => {
  if (dbInstance) return Promise.resolve(dbInstance);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_CONFIG.NAME, DB_CONFIG.VERSION);

    request.onerror = () => reject(request.error);

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onblocked = () => {
      console.warn("Database open request is blocked");
    };

    request.onupgradeneeded = () => {
      const db = request.result;

      // 📄 PAGES
      if (!db.objectStoreNames.contains(STORES.PAGES)) {
        const store = db.createObjectStore(STORES.PAGES, {
          keyPath: "id"
        });

        store.createIndex(INDEXES.PAGES.URL, "url", { unique: true });
        store.createIndex(INDEXES.PAGES.NORMALIZED_URL, "normalizedUrl", { unique: false });
        store.createIndex(INDEXES.PAGES.DOMAIN, "domain", { unique: false });
      } else {
        const tx = request.transaction;
        if (!tx) return;
        const store = tx.objectStore(STORES.PAGES);

        if (!store.indexNames.contains(INDEXES.PAGES.NORMALIZED_URL)) {
          store.createIndex(INDEXES.PAGES.NORMALIZED_URL, "normalizedUrl", { unique: false });
        }
      }

      // 🖍 HIGHLIGHTS
      if (!db.objectStoreNames.contains(STORES.HIGHLIGHTS)) {
        const store = db.createObjectStore(STORES.HIGHLIGHTS, {
          keyPath: "id"
        });

        store.createIndex(INDEXES.HIGHLIGHTS.URL, "url", { unique: false });
        store.createIndex(INDEXES.HIGHLIGHTS.PAGE_ID, "pageId", { unique: false });
      }

      // 📝 NOTES
      if (!db.objectStoreNames.contains(STORES.NOTES)) {
        const store = db.createObjectStore(STORES.NOTES, {
          keyPath: "id"
        });

        store.createIndex(INDEXES.NOTES.URL, "url", { unique: false });
        store.createIndex(INDEXES.NOTES.PAGE_ID, "pageId", { unique: false });
      }

      // ⏰ REMINDERS
      if (!db.objectStoreNames.contains(STORES.REMINDERS)) {
        const store = db.createObjectStore(STORES.REMINDERS, {
          keyPath: "id"
        });

        store.createIndex(INDEXES.REMINDERS.URL, "url", { unique: false });
        store.createIndex(INDEXES.REMINDERS.TRIGGER_AT, "triggerAt", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORES.HighlightNoteRelation)) {
  const store = db.createObjectStore(STORES.HighlightNoteRelation, {
    keyPath: "id"
  });

  store.createIndex(INDEXES.HighlightNoteRelation.HIGHLIGHT_ID, "highlightId", { unique: false });
  store.createIndex(INDEXES.HighlightNoteRelation.NOTE_ID, "noteId", { unique: false });
  store.createIndex(INDEXES.HighlightNoteRelation.PAGE_ID, "pageId", { unique: false });
}

    };
  });
};