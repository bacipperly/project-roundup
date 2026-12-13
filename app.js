const LABELS = { kids: "Kids' game", mine: "My game", other: "Other", unsorted: "Unsorted" };

let projects = [];
let current = new URLSearchParams(location.search).get("c") || "all";

// Stable, friendly color per project, derived from its repo name.
function hue(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return h;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function card(p) {
  const h = hue(p.repo);
  const link = p.play || p.source;
  return `
    <article class="card" style="--h:${h}">
      <a class="tile" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Open ${esc(p.title)}">
        <span>${esc(p.title.charAt(0))}</span>
      </a>
      <div class="body">
        <span class="tag tag-${esc(p.category)}">${esc(LABELS[p.category] || p.category)}</span>
        <h2><a href="${esc(link)}" target="_blank" rel="noopener">${esc(p.title)}</a></h2>
        <p>${esc(p.blurb) || "<em>No description yet.</em>"}</p>
        <div class="links">
          ${p.play ? `<a class="play" href="${esc(p.play)}" target="_blank" rel="noopener">Play</a>` : ""}
          <a href="${esc(p.source)}" target="_blank" rel="noopener">Code</a>
          <time datetime="${esc(p.updated)}">Updated ${esc(p.updated)}</time>
        </div>
      </div>
    </article>`;
}

function render() {
  const visible = projects.filter(p => !p.hidden);
  const shown = current === "all" ? visible : visible.filter(p => p.category === current);
  document.getElementById("grid").innerHTML =
    shown.map(card).join("") || `<p class="empty">Nothing here yet.</p>`;
  document.getElementById("count").textContent =
    `${shown.length} of ${visible.length} projects`;
  document.querySelectorAll("#tabs button").forEach(b => {
    b.classList.toggle("active", b.dataset.cat === current);
    const n = b.dataset.cat === "all" ? visible.length
      : visible.filter(p => p.category === b.dataset.cat).length;
    b.dataset.n = n;
  });
}

document.getElementById("tabs").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  current = b.dataset.cat;
  history.replaceState(null, "", current === "all" ? location.pathname : `?c=${current}`);
  render();
});

fetch("projects.json")
  .then(r => r.json())
  .then(data => { projects = data; render(); })
  .catch(() => {
    document.getElementById("grid").innerHTML =
      `<p class="empty">Couldn't load projects.json. Serve this folder over HTTP (not file://).</p>`;
  });
