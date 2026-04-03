// content/index.ts

import { MESSAGE } from "../shared/constant";
import { initScrollTracking, restoreScroll } from "./scroll";
import { normalizeUrl, sendMessage, wait } from "./utility/helpers";
import { renderHighlights } from "./highlight";
import { mountUIRoot } from "./ui/root";

const init = async () => {
  try {
    const url = window.location.href;
    const normalizedUrl = normalizeUrl(url);

    // Retry logic for service worker initialization
    let data = null;
    let retries = 3;

    while (!data && retries > 0) {
      try {
        data = await sendMessage<any>(MESSAGE.PAGE_VISIT, {
          url,
          normalizedUrl,
          domain: location.hostname,
          path: location.pathname,
          title: document.title
        });
        break;
      } catch (error) {
        retries--;
        if (retries > 0) {
          console.warn("PAGE_VISIT failed, retrying...", error);
          await wait(500);
        } else {
          throw error;
        }
      }
    }

    if (!data) {
      throw new Error("Failed to initialize page visit after retries");
    }

    const { page, highlights, reminders } = data;

    (window as any).__PAGE_ID__ = page?.id;

    // 🟡 Mount Selection UI (must be before highlights)
    mountUIRoot();

    // 🥇 Restore scroll
    if (page?.autoScroll) {
      await restoreScroll(page.scrollY, page.maxScroll, window.location.hash);
    }

    // Start tracking after initial restore attempt
    initScrollTracking();

    // 🥈 Highlights
    setTimeout(() => {
      renderHighlights(highlights || []);
    }, 200);

    // 🥉 Reminders
    setTimeout(() => {
      // showReminders(reminders || []);
    }, 300);

  } catch (error) {
    console.error("Content Init Error:", error);
    // Continue anyway - extension should still work even if init fails
    initScrollTracking();
    // Still mount UI even if init fails
    mountUIRoot();
  }
};

// -----------------------------
// 🔹 Start
// -----------------------------

init();