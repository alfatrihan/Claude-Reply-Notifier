// Runs inside the offscreen document. Plays the chime when the background asks.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "PLAY_CHIME") return;
  window.ClaudeChime.play().then((ok) => sendResponse({ ok }));
  return true; // keep the channel open for the async response
});
