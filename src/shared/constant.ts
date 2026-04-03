// shared/constants.ts

export const MESSAGE = {
  PAGE_VISIT: "PAGE_VISIT",
  GET_PAGE_DATA: "GET_PAGE_DATA",

  SAVE_SCROLL: "SAVE_SCROLL",

  SAVE_HIGHLIGHT: "SAVE_HIGHLIGHT",
  GET_HIGHLIGHTS: "GET_HIGHLIGHTS",

  SAVE_NOTE: "SAVE_NOTE",
  GET_NOTES: "GET_NOTES",

  SAVE_REMINDER: "SAVE_REMINDER",
  GET_REMINDERS: "GET_REMINDERS",

  LINK_HIGHLIGHT_NOTE : "LINK_HIGHLIGHT_NOTE",
} as const;

export type MessageType = typeof MESSAGE[keyof typeof MESSAGE];

export const SCROLL_CONFIG = {
  DEBOUNCE_MS: 1000,
};

export const HIGHLIGHT_CONFIG = {
  DEFAULT_COLOR: "yellow",
  COLORS: ["yellow", "blue", "red", "green", "pink", "purple" , "color-picker"] as const,
};

export const MATCH_CONFIG = {
  CONTEXT_LENGTH: 30,
  MAX_RETRY: 3,
};