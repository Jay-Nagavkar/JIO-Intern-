const authorSelect = document.querySelector("#author-select");
const reloadBtn = document.querySelector("#reload-btn");
const errorBtn = document.querySelector("#error-btn");
const stateBanner = document.querySelector("#state-banner");
const postsGrid = document.querySelector("#posts-grid");

const API_BASE_URL = "https://jsonplaceholder.typicode.com";

function setUIState(state, message = "") {
  stateBanner.replaceChildren();
  stateBanner.className = "state-banner";

  if (state === "loading") {
    stateBanner.classList.add("state-loading");
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    stateBanner.append(spinner, text);
    reloadBtn.disabled = true;
    errorBtn.disabled = true;
    authorSelect.disabled = true;
    return;
  }

  reloadBtn.disabled = false;
  errorBtn.disabled = false;
  authorSelect.disabled = false;

  if (state === "success") {
    stateBanner.classList.add("state-success");
    stateBanner.textContent = message;
  } else if (state === "error") {
    stateBanner.classList.add("state-error");
    stateBanner.textContent = message;
  } else {
    stateBanner.classList.add("hidden");
  }
}

function renderPosts(posts) {
  postsGrid.replaceChildren();

  for (const post of posts) {
    const card = document.createElement("article");
    card.className = "post-card";

    const headerMeta = document.createElement("div");
    headerMeta.className = "post-meta";

    const postIdSpan = document.createElement("span");
    postIdSpan.textContent = `POST #${post.id}`;

    const authorSpan = document.createElement("span");
    authorSpan.textContent = `Author #${post.userId}`;

    headerMeta.append(postIdSpan, authorSpan);

    const title = document.createElement("h2");
    title.className = "post-title";
    title.textContent = post.title;

    const body = document.createElement("p");
    body.className = "post-body";
    body.textContent = post.body;

    card.append(headerMeta, title, body);
    postsGrid.appendChild(card);
  }
}

async function fetchAndParseJson(endpointUrl) {
  postsGrid.replaceChildren();
  setUIState("loading", `Requesting JSON payload from ${endpointUrl}...`);

  try {
    const response = await fetch(endpointUrl);

    if (!response.ok) {
      throw new Error(`HTTP Error ${response.status}: Failed to retrieve JSON resource.`);
    }

    const parsedData = await response.json();

    if (!Array.isArray(parsedData)) {
      throw new Error("Invalid JSON format: Expected an array of records.");
    }

    renderPosts(parsedData);
    setUIState("success", `Success: Parsed ${parsedData.length} JSON records.`);
  } catch (error) {
    setUIState("error", `Error State Triggered — ${error.message}`);
  }
}

function loadSelectedPosts() {
  const selectedAuthor = authorSelect.value;
  const queryUrl = selectedAuthor === "all"
    ? `${API_BASE_URL}/posts?_limit=10`
    : `${API_BASE_URL}/posts?userId=${encodeURIComponent(selectedAuthor)}&_limit=6`;

  fetchAndParseJson(queryUrl);
}

reloadBtn.addEventListener("click", loadSelectedPosts);
authorSelect.addEventListener("change", loadSelectedPosts);

errorBtn.addEventListener("click", () => {
  fetchAndParseJson(`${API_BASE_URL}/invalid-endpoint-404`);
});

loadSelectedPosts();