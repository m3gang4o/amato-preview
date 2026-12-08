const catalogFilters = [...document.querySelectorAll(".catalog-filters button")];
const catalogDrinks = [...menu.featured, ...menu.drinks.filter(item => !item.featured)];

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const visibleClips = new Set();

function updateClip(clip) {
  if (!visibleClips.has(clip) || reducedMotion.matches || document.hidden) {
    clip.pause();
    return;
  }
  // The still frame also covers browsers that block muted autoplay.
  clip.play().catch(() => {});
}

const clipObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    const clip = entry.target;
    if (!clip.isConnected) continue;
    if (entry.isIntersecting) visibleClips.add(clip);
    else visibleClips.delete(clip);
    updateClip(clip);
  }
}) : null;

function syncVisibleClips() {
  visibleClips.forEach(updateClip);
}
document.addEventListener("visibilitychange", syncVisibleClips);
reducedMotion.addEventListener("change", syncVisibleClips);

function observeClips(clips) {
  clipObserver?.disconnect();
  visibleClips.forEach(clip => clip.pause());
  visibleClips.clear();
  for (const clip of clips) {
    if (clipObserver) clipObserver.observe(clip);
    else {
      visibleClips.add(clip);
      updateClip(clip);
    }
  }
}

function filmSpread(items, filmId, layout) {
  const spread = document.createElement("div");
  spread.className = "catalog-spread";
  spread.dataset.layout = layout;
  const film = document.createElement("div");
  film.className = "catalog-film";
  film.append(document.getElementById(filmId).content.cloneNode(true));
  spread.append(...items.map(makeMenuCard), film);
  return spread;
}

function showCategory(category) {
  const tiles = [];
  if (category !== "sweets") {
    tiles.push(filmSpread(catalogDrinks.slice(0, 6), "mango-film", "right"));
    if (catalogDrinks.length > 6) {
      tiles.push(filmSpread(catalogDrinks.slice(6), "pour-film", "left"));
    }
  }
  if (category !== "drinks") {
    tiles.push(filmSpread(menu.sweets, "reserve-film", "sweets"));
  }
  menuGrid.replaceChildren(...tiles);

  document.getElementById("drink-extras").hidden = category === "sweets";
  catalogFilters.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  });
  observeClips(menuGrid.querySelectorAll("video"));
}

function currentCategory() {
  const value = new URLSearchParams(location.search).get("menu");
  return catalogFilters.some(button => button.dataset.filter === value) ? value : "all";
}

for (const button of catalogFilters) {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    if (category === currentCategory()) return;
    const url = new URL(location.href);
    if (category === "all") url.searchParams.delete("menu");
    else url.searchParams.set("menu", category);
    history.pushState(null, "", url);
    showCategory(category);
  });
}
window.addEventListener("popstate", () => showCategory(currentCategory()));
showCategory(currentCategory());
