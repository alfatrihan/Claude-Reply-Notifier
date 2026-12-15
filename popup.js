const card = document.getElementById("card");
const switchEl = document.getElementById("power");
const stateEl = document.getElementById("state");
let enabled = true;

function render(on) {
  enabled = on;
  switchEl.setAttribute("aria-checked", String(on));
  card.classList.toggle("on", on);
  stateEl.textContent = on ? "Active" : "Disabled";
}

function load() {
  chrome.storage.local.get({ enabled: true }, (d) => render(d.enabled));
}
load();

switchEl.addEventListener("click", () => {
  chrome.storage.local.set({ enabled: !enabled }, load);
});
