// Local fallback data for offline viewing
const defaultGames = [
  {
    "id": "minecraft",
    "title": "Minecraft",
    "category": "strategy",
    "rating": "99%",
    "description": "Build and explore blocky worlds",
    "tags": ["minecraft", "building", "sandbox"],
    "thumbnail": "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=600&q=80",
    "iframe": "<iframe src=\"https://classic.minecraft.net/\" frameborder=\"0\" allowfullscreen></iframe>"
  }
];

let games = defaultGames;
let activeCategory = "all";

const gamesGrid = document.getElementById("gamesGrid");
const searchInput = document.getElementById("searchInput");
const categoryButtons = document.querySelectorAll(".strip-btn");

const gameModal = document.getElementById("gameModal");
const modalTitle = document.getElementById("modalTitle");
const iframeContainer = document.getElementById("iframeContainer");
const closeBtn = document.getElementById("closeBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");

// 1. Fetch from games.json with fallback
async function loadGames() {
  try {
    const res = await fetch("games.json");
    if (res.ok) {
      games = await res.json();
    }
  } catch (err) {
    console.log("Serving offline bundle.");
  }
  renderCards(games);
}

// 2. Render Cards
function renderCards(list) {
  gamesGrid.innerHTML = "";

  if (list.length === 0) {
    gamesGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 2rem;">No games found.</p>`;
    return;
  }

  list.forEach((game) => {
    const card = document.createElement("div");
    card.className = "game-card";

    const tagsHtml = game.tags ? game.tags.map((t) => `<span>${t}</span>`).join("") : "";

    card.innerHTML = `
      <div class="card-top">
        <span class="badge-cat">${game.category}</span>
        <span class="badge-rating"><span>★</span> ${game.rating || "98%"}</span>
        <img src="${game.thumbnail}" alt="${game.title}" loading="lazy" />
      </div>
      <div class="card-body">
        <h3>${game.title}</h3>
        <p>${game.description}</p>
        <div class="tags-row">
          ${tagsHtml}
        </div>
      </div>
    `;

    card.addEventListener("click", () => openGame(game));
    gamesGrid.appendChild(card);
  });
}

// 3. Search and Category Filter Logic
function filterGames() {
  const query = searchInput.value.toLowerCase().trim();

  const filtered = games.filter((game) => {
    const matchesCat =
      activeCategory === "all" || game.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch =
      game.title.toLowerCase().includes(query) ||
      game.description.toLowerCase().includes(query) ||
      (game.tags && game.tags.some((t) => t.toLowerCase().includes(query)));

    return matchesCat && matchesSearch;
  });

  renderCards(filtered);
}

categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    categoryButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.getAttribute("data-category");
    filterGames();
  });
});

searchInput.addEventListener("input", filterGames);

// 4. Modal Controls
function openGame(game) {
  modalTitle.textContent = game.title;
  iframeContainer.innerHTML = game.iframe;
  gameModal.classList.add("active");
}

function closeGame() {
  gameModal.classList.remove("active");
  iframeContainer.innerHTML = "";
}

closeBtn.addEventListener("click", closeGame);

fullscreenBtn.addEventListener("click", () => {
  const iframe = iframeContainer.querySelector("iframe");
  if (iframe?.requestFullscreen) {
    iframe.requestFullscreen();
  } else if (iframeContainer.requestFullscreen) {
    iframeContainer.requestFullscreen();
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && gameModal.classList.contains("active")) {
    closeGame();
  }
});

loadGames();