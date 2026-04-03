// db/DBwrite.ts

import { openDB } from "./indexdb";
import { STORES, INDEXES } from "./constant";

import {
  Page,
  PageInput,
  Highlight,
  HighlightInput,
  Note,
  NoteInput,
  Reminder,
  ReminderInput
} from "./models";

// -----------------------------
// 🔹 Helpers
// -----------------------------


const getStore = async (
  storeName: string,
  mode: IDBTransactionMode = "readonly"
) => {
  const db = await openDB();
  const tx = db.transaction(storeName, mode);
  return tx.objectStore(storeName);
};

const requestToPromise = <T = any>(req: IDBRequest<T>): Promise<T> => {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

const normalizeUrl = (url: string) => {
  try {
    const u = new URL(url);
    u.hash = "";
    u.search = "";
    return u.toString().replace(/\/$/, "");
  } catch {
    return url;
  }
};

// -----------------------------
// 📄 PAGE METHODS
// -----------------------------

export const upsertPage = async (data: PageInput): Promise<Page> => {
  const store = await getStore(STORES.PAGES, "readwrite");
  const normalizedUrl = data.normalizedUrl || normalizeUrl(data.url);
  const normalizedIndex = store.index(INDEXES.PAGES.NORMALIZED_URL);

  const existing = await requestToPromise<Page | undefined>(
    normalizedIndex.get(normalizedUrl)
  );

  let page: Page;

  if (existing) {
    page = {
      ...existing,
      ...data,
      normalizedUrl,
      visitCount: (existing.visitCount || 0) + 1,
      lastVisited: Date.now()
    };
  } else {
    page = {
      ...data,
      normalizedUrl,
      id: crypto.randomUUID(),
      visitCount: 1,
      lastVisited: Date.now(),
      scrollY: data.scrollY ?? 0,
      maxScroll: data.maxScroll ?? 0,
      autoScroll: data.autoScroll ?? true
    };
  }

  await requestToPromise(store.put(page));

  return page;
};

export const getPageByUrl = async (
  url: string
): Promise<Page | undefined> => {
  const store = await getStore(STORES.PAGES);
  const normalized = normalizeUrl(url);
  const normalizedIndex = store.index(INDEXES.PAGES.NORMALIZED_URL);

  const fromNormalized = await requestToPromise<Page | undefined>(
    normalizedIndex.get(normalized)
  );

  if (fromNormalized) return fromNormalized;

  const urlIndex = store.index(INDEXES.PAGES.URL);

  return requestToPromise<Page | undefined>(urlIndex.get(url));
};

export const getPageByNormalizedUrl = async (
  normalizedUrl: string
): Promise<Page | undefined> => {
  const store = await getStore(STORES.PAGES);
  const normalizedIndex = store.index(INDEXES.PAGES.NORMALIZED_URL);

  return requestToPromise<Page | undefined>(normalizedIndex.get(normalizedUrl));
};

export const updatePageScroll = async (
  url: string,
  scrollY: number,
  maxScroll: number,
  normalizedUrl?: string
): Promise<Page | undefined> => {
  const store = await getStore(STORES.PAGES, "readwrite");
  const normalized = normalizedUrl || normalizeUrl(url);
  const normalizedIndex = store.index(INDEXES.PAGES.NORMALIZED_URL);

  let existing = await requestToPromise<Page | undefined>(
    normalizedIndex.get(normalized)
  );

  if (!existing) {
    const urlIndex = store.index(INDEXES.PAGES.URL);
    existing = await requestToPromise<Page | undefined>(urlIndex.get(url));
  }

  if (!existing) return undefined;

  const updated: Page = {
    ...existing,
    scrollY,
    maxScroll
  };

  await requestToPromise(store.put(updated));

  return updated;
};

// -----------------------------
// 🖍 HIGHLIGHTS
// -----------------------------

export const addHighlight = async (
  data: HighlightInput
): Promise<Highlight> => {
  const store = await getStore(STORES.HIGHLIGHTS, "readwrite");

  const highlight: Highlight = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: Date.now()
  };

  await requestToPromise(store.add(highlight));

  return highlight;
};

export const getHighlightsByUrl = async (
  url: string
): Promise<Highlight[]> => {
  const store = await getStore(STORES.HIGHLIGHTS);
  const index = store.index(INDEXES.HIGHLIGHTS.URL);

  return requestToPromise<Highlight[]>(index.getAll(url));
};

// -----------------------------
// 📝 NOTES
// -----------------------------

export const addNote = async (data: NoteInput): Promise<Note> => {
  const store = await getStore(STORES.NOTES, "readwrite");

  const note: Note = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  await requestToPromise(store.add(note));

  return note;
};

export const getNotesByUrl = async (
  url: string
): Promise<Note[]> => {
  const store = await getStore(STORES.NOTES);
  const index = store.index(INDEXES.NOTES.URL);

  return requestToPromise<Note[]>(index.getAll(url));
};


export const createHighlightNoteRelation = async (
  highlightId: string,
  noteId: string,
  pageId: string
) => {
  const store = await getStore(STORES.HighlightNoteRelation, "readwrite");

  const relation = {
    id: crypto.randomUUID(),
    highlightId,
    noteId,
    pageId,
    createdAt: Date.now()
  };

  await requestToPromise(store.add(relation));

  return relation;
};

export const getNotesByHighlight = async (highlightId: string) => {
  const store = await getStore(STORES.HighlightNoteRelation);
  const index = store.index("highlightId");

  const relations = await requestToPromise<any[]>(
    index.getAll(highlightId)
  );

  return relations.map(r => r.noteId);
};
// -----------------------------
// ⏰ REMINDERS
// -----------------------------

export const addReminder = async (
  data: ReminderInput
): Promise<Reminder> => {
  const store = await getStore(STORES.REMINDERS, "readwrite");

  const reminder: Reminder = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    shown: false
  };

  await requestToPromise(store.add(reminder));

  return reminder;
};

export const getRemindersByUrl = async (
  url: string
): Promise<Reminder[]> => {
  const store = await getStore(STORES.REMINDERS);
  const index = store.index(INDEXES.REMINDERS.URL);

  return requestToPromise<Reminder[]>(index.getAll(url));
};