const form = document.querySelector("#chatForm");
const prompt = document.querySelector("#prompt");
const send = document.querySelector("#send");
const messages = document.querySelector("#messages");
const welcome = document.querySelector("#welcome");
const modeTitle = document.querySelector("#modeTitle");
const connectionText = document.querySelector("#connectionText");
const sidebar = document.querySelector("#sidebar");
let mode = "Build";
let busy = false;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function renderBubble(text) {
  const codePattern = /```([\s\S]*?)(?:```|$)/g;
  let html = "";
  let cursor = 0;
  let match;
  while ((match = codePattern.exec(text)) !== null) {
    html += `<p>${escapeHtml(text.slice(cursor, match.index)).replace(/\n/g, "<br>")}</p>`;
    html += `<pre><code>${escapeHtml(match[1])}</code></pre>`;
    cursor = match.index + match[0].length;
  }
  html += `<p>${escapeHtml(text.slice(cursor)).replace(/\n/g, "<br>")}</p>`;
  return html;
}

function addMessage(role, text) {
  welcome.hidden = true;
  const item = document.createElement("article");
  item.className = `message ${role}`;
  item.innerHTML = `<div class="avatar">${role === "user" ? "YOU" : "OG"}</div><div class="bubble">${role === "assistant" ? renderBubble(text) : escapeHtml(text)}</div>`;
  messages.appendChild(item);
  item.scrollIntoView({ behavior: "smooth", block: "end" });
  return item;
}

async function checkConnection() {
  connectionText.textContent = "Local demo mode";
}

async function sendMessage(text) {
  if (busy) return;
  busy = true;
  send.disabled = true;
  addMessage("user", text);
  prompt.value = "";
  const pending = addMessage("assistant", "Working…");
  window.setTimeout(() => {
    pending.querySelector(".bubble").innerHTML = renderBubble(
      `I’m ready to help in ${mode.toLowerCase()} mode.\n\nYour request: ${text}\n\nConnect an AI API at \`/api/chat\` to enable live responses.`
    );
    busy = false;
    send.disabled = false;
  }, 500);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = prompt.value.trim();
  if (text) sendMessage(text);
});

prompt.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll(".nav").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    mode = button.dataset.mode;
    modeTitle.textContent = `${mode} software`;
    if (mode === "Explain") modeTitle.textContent = "Explain code";
    if (mode === "Plan") modeTitle.textContent = "Plan a project";
    sidebar.classList.remove("open");
  });
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    prompt.value = button.dataset.prompt;
    prompt.focus();
  });
});

document.querySelector("#newChat").addEventListener("click", () => {
  messages.replaceChildren();
  welcome.hidden = false;
  prompt.value = "";
  sidebar.classList.remove("open");
});

document.querySelector("#menu").addEventListener("click", () => sidebar.classList.toggle("open"));
checkConnection();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}
