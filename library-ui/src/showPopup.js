/** @format */

export default function showPopup(message) {
  const overlay = document.createElement("div");
  overlay.className = "popup-overlay";

  const box = document.createElement("div");
  box.className = "popup-box";

  const title = document.createElement("h3");
  title.textContent = "📚 Digital Public Library";

  const text = document.createElement("p");
  text.textContent = message;

  const ok = document.createElement("button");
  ok.className = "popup-ok";
  ok.textContent = "OK";
  ok.onclick = () => overlay.remove();

  box.append(title, text, ok);
  overlay.append(box);
  document.body.append(overlay);
  ok.focus();
}
