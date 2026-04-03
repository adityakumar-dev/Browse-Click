// content/scroll.ts

import { MESSAGE, SCROLL_CONFIG } from "../shared/constant";
import { wait , sendMessage } from "./utility/helpers";

let timeout: number | null = null;

const getMaxScrollY = () => {
  const doc = document.documentElement;
  return Math.max(0, doc.scrollHeight - window.innerHeight);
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

const sendScroll = async () => {
  const url = window.location.href;

  await  sendMessage <any>(
  MESSAGE.SAVE_SCROLL,
     {
      url,
      normalizedUrl: normalizeUrl(url),
      hash: window.location.hash || "",
      scrollY: window.scrollY,
      maxScroll: getMaxScrollY()
    }
  );
};

export const initScrollTracking = () => {
  const debouncedSave = () => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = window.setTimeout(() => {
      sendScroll();
    }, SCROLL_CONFIG.DEBOUNCE_MS);
  };

  window.addEventListener("scroll", debouncedSave, { passive: true });

  // Save when layout/viewport changes or user leaves tab/page
  window.addEventListener("resize", debouncedSave);
  window.addEventListener("pagehide", sendScroll);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      sendScroll();
    }
  });
};



export const restoreScroll = async (
  scrollY: number,
  savedMaxScroll?: number,
  hashValue?: string
): Promise<"position" | "hash" | "none"> => {
  if (typeof scrollY !== "number") return "none";

  let expectedTop = scrollY;

  const tryRestore = () => {
    const currentMax = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const restoredTop =
      typeof savedMaxScroll === "number" && savedMaxScroll > 0
        ? (scrollY / savedMaxScroll) * currentMax
        : scrollY;

    const clampedTop = Math.max(0, Math.min(restoredTop, currentMax));
    expectedTop = clampedTop;

    window.scrollTo({
      top: clampedTop,
      behavior: "auto"
    });
  };

  // Retry because DOM/content can change after load
  for (const delay of [100, 400, 1000]) {
    await wait(delay);
    tryRestore();
  }

  const currentY = window.scrollY;
  const mismatch = Math.abs(currentY - expectedTop) > 64;

  if (mismatch && hashValue && scrollToHashSection(hashValue)) {
    showRestoreFallbackNotice(hashValue);
    return "hash";
  }

  return "position";
};



const showRestoreFallbackNotice = (hash: string) => {
  // UI intentionally deferred.
  // Keep this function for future button/onClick integration.
  console.info("Scroll restore used section fallback:", hash);
};

const scrollToHashSection = (hashValue: string): boolean => {
  const raw = hashValue?.startsWith("#") ? hashValue.slice(1) : hashValue;
  const id = decodeURIComponent(raw || "").trim();
  if (!id) return false;

  const byId = document.getElementById(id);
  const escapedId = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(id) : id;
  const byName = document.querySelector(`[name="${escapedId}"]`) as HTMLElement | null;
  const target = byId || byName;

  if (!target) return false;

  target.scrollIntoView({ behavior: "auto", block: "start" });
  return true;
};
