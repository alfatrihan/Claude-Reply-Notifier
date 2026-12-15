# Claude Reply Notifier: Detailed Feature Notes (Private)

This file is not published to Git. It describes how the extension works internally.

## 1. Detecting when a reply finishes (content.js)

- The page is checked every 500 ms.
- While a reply is being generated, two signals are checked:
  1. A message marked with `data-is-streaming="true"`.
  2. A button whose `aria-label`, `data-testid` or `title` contains the word "stop".
- A reply counts as finished only after the "not generating" state has been seen three times in a row (about 1.5 seconds). This stops a wrong sound from playing during short pauses.
- When it finishes, the background script receives a `CLAUDE_REPLY_DONE` message.

## 2. Background and sound (background.js, offscreen.js, chime.js)

- `handleReplyDone()` first saves the `lastDoneAt` time, then checks `enabled`.
- If `enabled` is true, a `PLAY_CHIME` message is sent to the offscreen document.
- If the sound cannot play, a browser notification is shown (unless in `silent` mode).
- The sound is generated with Web Audio, so no sound file is needed.
- The AudioContext starts on the user's first click or key press, because of Chrome's autoplay policy.

## 3. Popup and storage (popup.html, popup.js)

- The switch value is stored in `chrome.storage.local` under the key `enabled`.
- When the popup opens, it reads the current state and shows it. Clicking the switch flips the value.
- Dark theme: background `#17171a`, Claude orange `#D97757`.
- Popup width is 290px. The description text is kept on one line (`nowrap`).

## 4. File map

| File | Purpose |
|---|---|
| manifest.json | Extension identity, permissions, content script |
| content.js | Detects when a Claude reply finishes |
| background.js | Handles messages, controls sound and notifications |
| offscreen.html / offscreen.js | Separate context for playing sound |
| chime.js | Generates the "ding" sound |
| popup.html / popup.js | Toolbar popup and switch |
| icons/ | Extension icons |

## 5. Maintenance notes

- If Claude's UI changes, update the button check in the `isGenerating()` function in `content.js`.
- The `TEST_SOUND` message is no longer sent from the popup, but `background.js` still handles it.
- When you change the version, update `version` in `manifest.json`.
