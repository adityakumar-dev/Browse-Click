// db/constants.ts

export const DB_CONFIG = {
  NAME: "browser_brain",
  VERSION: 2,
};

export const STORES = {
  PAGES: "pages",
  HIGHLIGHTS: "highlights",
  NOTES: "notes",
  REMINDERS: "reminders",
  HighlightNoteRelation : "highlight_note_relation",
} as const;

export const INDEXES = {
  PAGES: {
    URL: "url",
    NORMALIZED_URL: "normalizedUrl",
    DOMAIN: "domain",
  },

  HIGHLIGHTS: {
    URL: "url",
    PAGE_ID: "pageId",
  },

  NOTES: {
    URL: "url",
    PAGE_ID: "pageId",
  },

  REMINDERS: {
    URL: "url",
    TRIGGER_AT: "triggerAt",
  },

  HighlightNoteRelation: {
    NOTE_ID: "noteId",
    HIGHLIGHT_ID: "highlightId",
    PAGE_ID: "pageId",
    
  }
} as const;

