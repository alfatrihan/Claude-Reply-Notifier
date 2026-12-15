const OFFSCREEN_PATH = "offscreen.html";

async function ensureOffscreen() {
  const existing = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
    documentUrls: [chrome.runtime.getURL(OFFSCREEN_PATH)]
  });
  if (existing.length > 0) return;
  await chrome.offscreen.createDocument({
    url: OFFSCREEN_PATH,
    reasons: ["AUDIO_PLAYBACK"],
    justification: "Play a short notification chime when Claude finishes a reply."
  });
}

async function playChime() {
  try {
    await ensureOffscreen();
    const res = await chrome.runtime.sendMessage({ type: "PLAY_CHIME" });
    return !!res?.ok;
  } catch (e) {
    console.warn("Chime failed:", e);
    return false;
  }
}

function showNotification(withSound) {
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: "Claude Finished Replying",
    message: "Your new response is ready.",
    priority: 1,
    silent: !withSound
  }, (id) => {
    if (chrome.runtime.lastError) console.warn("Notification failed:", chrome.runtime.lastError.message);
  });
}

async function handleReplyDone() {
  const { enabled } = await chrome.storage.local.get({ enabled: true });
  await chrome.storage.local.set({ lastDoneAt: Date.now() });
  if (!enabled) return;
  const played = await playChime();
  showNotification(!played);
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "CLAUDE_REPLY_DONE") {
    handleReplyDone();
    return;
  }
  if (message?.type === "TEST_SOUND") {
    playChime().then((ok) => sendResponse({ ok }));
    return true;
  }
});
