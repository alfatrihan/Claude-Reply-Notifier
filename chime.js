// একটি ছোট, নরম "টুং" সাউন্ড। আলাদা কোনো ফাইল লাগে না।
// Chrome-এর অটোপ্লে নীতির কারণে AudioContext একটি ব্যবহারকারীর ক্লিক/কী-প্রেসের পরে
// চালু (resume) করতে হয়। তাই কনটেন্ট স্ক্রিপ্টে প্রথম ইন্টারঅ্যাকশনে এটি প্রস্তুত করা হয়।
(() => {
  "use strict";

  let ctx = null;

  function getContext() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    return ctx;
  }

  // ব্যবহারকারীর প্রথম ক্লিক/কী-প্রেসে AudioContext চালু করে রাখা
  function unlockOnFirstGesture() {
    const unlock = () => {
      const c = getContext();
      if (c && c.state === "suspended") c.resume().catch(() => {});
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
  }

  function play() {
    const c = getContext();
    if (!c) return Promise.resolve(false);

    const start = () => {
      const now = c.currentTime + 0.02;
      const notes = [
        { freq: 880, start: 0, duration: 0.9, gain: 0.18 },
        { freq: 1318.5, start: 0.08, duration: 0.8, gain: 0.1 }
      ];
      notes.forEach(({ freq, start: s, duration, gain }) => {
        const osc = c.createOscillator();
        const env = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + s);
        env.gain.setValueAtTime(0.0001, now + s);
        env.gain.linearRampToValueAtTime(gain, now + s + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, now + s + duration);
        osc.connect(env);
        env.connect(c.destination);
        osc.start(now + s);
        osc.stop(now + s + duration + 0.05);
      });
      return true;
    };

    if (c.state === "suspended") {
      return c.resume().then(start).catch(() => false);
    }
    return Promise.resolve(start());
  }

  unlockOnFirstGesture();
  window.ClaudeChime = { play };
})();
