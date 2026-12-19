const LABELS = { kids: "Kids' game", mine: "My game", other: "Other", unsorted: "Unsorted" };

// A share page (like kids/index.html) sets data-only="kids" on <body> to show
// just that category, with no filter buttons, tags or code links.
// data-base points back to the site root from that page's folder.
const ONLY = document.body.dataset.only || null;
const BASE = document.body.dataset.base || "";

let projects = [];
let current = ONLY || new URLSearchParams(location.search).get("c") || "all";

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
  const pic = p.image
    ? `<img src="${esc(BASE + p.image)}" alt="" loading="lazy"
         onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'letter',textContent:${esc(JSON.stringify(p.title.charAt(0)))}}))">`
    : `<span class="letter">${esc(p.title.charAt(0))}</span>`;
  // The picture and title form one large link: the main tap target.
  return `
    <article class="card" style="--h:${h}">
      <a class="main" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Play ${esc(p.title)}" title="${esc(p.blurb)}">
        <div class="tile">${pic}${p.play ? `<span class="play" aria-hidden="true">▶</span>` : ""}</div>
        <h2>${esc(p.title)}</h2>
      </a>
      ${ONLY ? "" : `<div class="meta">
        <span class="tag tag-${esc(p.category)}">${esc(LABELS[p.category] || p.category)}</span>
        <a class="code" href="${esc(p.source)}" target="_blank" rel="noopener">Code</a>
      </div>`}
    </article>`;
}

function render() {
  const visible = projects.filter(p => !p.hidden);
  const shown = current === "all" ? visible : visible.filter(p => p.category === current);
  document.getElementById("grid").innerHTML =
    shown.map(card).join("") || `<p class="empty">Nothing here yet.</p>`;
  document.getElementById("count").textContent = ONLY
    ? `${shown.length} games` : `${shown.length} of ${visible.length} projects`;
  document.querySelectorAll("#tabs button").forEach(b => {
    b.classList.toggle("active", b.dataset.cat === current);
    const n = b.dataset.cat === "all" ? visible.length
      : visible.filter(p => p.category === b.dataset.cat).length;
    b.dataset.n = n;
  });
}

document.getElementById("tabs")?.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  current = b.dataset.cat;
  history.replaceState(null, "", current === "all" ? location.pathname : `?c=${current}`);
  render();
});

fetch(BASE + "projects.json")
  .then(r => r.json())
  .then(data => { projects = data; render(); })
  .catch(() => {
    document.getElementById("grid").innerHTML =
      `<p class="empty">Couldn't load projects.json. Serve this folder over HTTP (not file://).</p>`;
  });
