// db/models.ts

// 🔹 Base Types
export type ID = string;
export type URLString = string;
export type Timestamp = number;

// -----------------------------
// 📄 PAGE MODEL
// -----------------------------

export interface Page {
  id: ID;

  url: URLString;
  normalizedUrl: URLString;

  domain: string;
  path: string;

  title: string;

  lastVisited: Timestamp;
  visitCount: number;

  scrollY: number;
  maxScroll: number;

  autoScroll: boolean;
}

// Used when inserting/updating (partial allowed)
export type PageInput = Omit<
  Page,
  "id" | "visitCount" | "lastVisited"
> &
  Partial<
    Pick<
      Page,
      "visitCount" | "lastVisited" | "scrollY" | "maxScroll" | "autoScroll"
    >
  >;


// -----------------------------
// 🖍 HIGHLIGHT MODEL
// -----------------------------
export interface Highlight {
  id: ID;

  pageId: ID;
  url: URLString;

  text: string;

  color: string;      // "#ff5733"
  textColor?: string; // auto-calculated if missing

  contextBefore: string;
  contextAfter: string;

  createdAt: Timestamp;
  updatedAt?: Timestamp;
  selectionStart?: number;
  selectionEnd?: number;
}

export type HighlightInput = Omit<
  Highlight,
  "id" | "createdAt" | "updatedAt"
>;

// -----------------------------
// 📝 NOTE MODEL
// -----------------------------

export interface Note {
  id: ID;

  pageId: ID;
  url: URLString;

  content: string;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type NoteInput = Omit<
  Note,
  "id" | "createdAt" | "updatedAt"
>;


// -----------------------------
// ⏰ REMINDER MODEL
// -----------------------------

export interface Reminder {
  id: ID;

  pageId: ID;
  url: URLString;

  message: string;

  triggerAt?: Timestamp;
  shown: boolean;

  createdAt: Timestamp;
}

export type ReminderInput = Omit<
  Reminder,
  "id" | "createdAt" | "shown"
> &
  Partial<Pick<Reminder, "triggerAt">>;
export interface HighlightNoteRelation {
  id: string;

  highlightId: string;
  noteId: string;

  pageId: string; 

  createdAt: number;
}


// -----------------------------
// 🧠 OPTIONAL (FUTURE SAFE)
// -----------------------------

export type DBRecord =
  | Page
  | Highlight
  | Note
  | Reminder;