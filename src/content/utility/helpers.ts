// content/utility/helpers.ts

export const sendMessage = <T = any>(type: string, payload?: any): Promise<T> => {
  return new Promise((resolve, reject) => {
    try {
      chrome.runtime.sendMessage({ type, payload }, (res) => {
        // Handle the case where extension context is invalidated
        const error = chrome.runtime.lastError;
        if (error) {
          reject(new Error(error.message || "Extension context invalidated"));
          return;
        }

        if (!res?.success) {
          reject(new Error(res?.error || "Unknown error"));
          return;
        }

        resolve(res.data);
      });
    } catch (error) {
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
};

// -----------------------------
// 🔹 URL Normalization (important)
// -----------------------------

export const normalizeUrl = (url: string) => {
  try {
    const u = new URL(url);
    u.hash = ""; // remove #section
    u.search = ""; // remove query (optional for MVP)
    return u.toString().replace(/\/$/, "");
  } catch {
    return url;
  }
};

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
