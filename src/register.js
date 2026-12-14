// Registers the card and the editor with Home Assistant and logs the version.

if (!customElements.get("kairos-card")) {
  customElements.define("kairos-card", KairosCard);
}
if (!customElements.get("kairos-card-editor")) {
  customElements.define("kairos-card-editor", KairosCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "kairos-card")) {
  window.customCards.push({
    type: "kairos-card",
    name: "Kairos",
    description: "Price, heatmap, or breakdown chart (bar, line) for day-ahead electricity prices.",
    preview: true,
  });
}

console.info(`%c KAIROS-CARD %c v${KAIROS_VERSION} `, "color:white;background:#8e44ad", "");
