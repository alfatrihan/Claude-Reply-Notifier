(() => {
  "use strict";

  // Claude's composer shows a red "stop" square button while a reply is streaming,
  // and switches back to the normal send/voice button when the reply is finished.
  // We detect "generating" using several signals, because the exact DOM can change.
  function isGenerating() {
    // 1. Messages marked as streaming
    if (document.querySelector('[data-is-streaming="true"]')) return true;

    // 2. Any button whose label or test id mentions "stop"
    const buttons = document.querySelectorAll("button, [role='button']");
    for (const b of buttons) {
      const label = (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("data-testid") || "") + " " + (b.getAttribute("title") || "");
      if (/stop/i.test(label)) return true;
    }
    return false;
  }

  let wasGenerating = false;
  let settleTimer = null;
  let stableFalseCount = 0;

  function reportDone() {
    try {
      chrome.runtime.sendMessage({ type: "CLAUDE_REPLY_DONE", at: Date.now() }, () => {
        void chrome.runtime.lastError;
      });
    } catch (e) {
      // extension reloaded; refresh the claude.ai tab
    }
  }

  // Poll every 500ms. Polling is more reliable than relying only on DOM mutations.
  setInterval(() => {
    const generating = isGenerating();

    if (generating) {
      wasGenerating = true;
      stableFalseCount = 0;
      return;
    }

    if (wasGenerating) {
      // Require the "not generating" state to hold for ~1.2s so brief gaps don't trigger it.
      stableFalseCount++;
      if (stableFalseCount >= 3) {
        wasGenerating = false;
        stableFalseCount = 0;
        console.log("[Claude Reply Notifier] reply finished");
        reportDone();
      }
    }
  }, 500);

  console.log("[Claude Reply Notifier] watching for replies");
})();
