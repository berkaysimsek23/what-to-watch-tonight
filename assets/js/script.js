// Find images from the home page or the pages folder.
const rootPath = document.body.dataset.root || "";

// Open and close the menu on phones.
const menuToggle = document.querySelector(".menu-toggle");
menuToggle.hidden = false;
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!open));
  menuToggle.textContent = open ? "Menu" : "Close menu";
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuToggle.offsetWidth && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.click();
    menuToggle.focus();
  }
});

// ===================================================================
// SCRIPT.JS — All the JavaScript code of the site
// The data comes from the "titles" list in data.js.
// Each section first checks "is this element on this page?",
// because the same file is loaded on every page.
// ===================================================================


// ---------- SAFE STORAGE: read and save lists without crashing ----------
// Read a saved list from localStorage. If there is no data, or the data is broken, we use an empty list.
function readSavedList(name) {
  try {
    const list = JSON.parse(localStorage.getItem(name));
    if (Array.isArray(list)) {
      return list;
    }
  } catch (error) {
    // The saved text is broken, or the browser blocks storage. We continue with an empty list.
  }
  return [];
}

// Save a list in localStorage. If the browser blocks it, the page still works until it is closed.
function saveList(name, list) {
  try {
    localStorage.setItem(name, JSON.stringify(list));
  } catch (error) {
    // Storage is blocked or full. There is nothing more to do.
  }
}


// ---------- 0) FAVORITES: "My list" ----------
// localStorage: the small memory of the browser. The data stays even after the page is closed.
// Every user has a separate browser, so everyone's list is private.
// localStorage can only store text. So we turn the list into text with JSON.stringify
// when we save it, and back into a list with JSON.parse when we read it.
// readSavedList() gives an empty list if there is no saved data yet or the data is broken.
// We keep only the ids that still exist in data.js.
let favorites = readSavedList("favorites").filter(id => titles.some(item => item.id === id));

// Runs when the heart button is clicked: adds the title to the list or removes it
function toggleFavorite(event, id) {
  event.stopPropagation(); // Do not pass the click to the card (or the detail window would open too)

  // 1) Remove it if it is in the list, otherwise add it
  if (favorites.includes(id)) {
    favorites = favorites.filter(favoriteId => favoriteId !== id);
  } else {
    favorites.push(id);
  }

  // 2) Save the new list in the browser
  saveList("favorites", favorites);

  // 3) Update all hearts of this title on the page (filled or empty)
  const isFavorite = favorites.includes(id);
  document.querySelectorAll('[data-id="' + id + '"]').forEach(button => {
    button.classList.toggle("active", isFavorite);
    button.setAttribute("aria-pressed", String(isFavorite));
    if (button.classList.contains("list-action")) button.textContent = isFavorite ? "Remove from my list" : "Add to my list";
  });

  // 4) If "My list" is open on the Discover page, refresh the list
  if (discoverGrid && selectedType === "favorites") {
    updateList();
  }
}


// ---------- 1) SHARED FUNCTION: creates a card for a movie/series ----------
// Input: one item from the list. Output: the HTML card of that item (as text).
function createCard(item) {
  // Path of the poster file: each poster is named with the id of the title (e.g. posters/21.jpg)
  const posterPath = rootPath + "assets/images/posters/" + item.id + ".jpg";

  // Is this title in the favorites? If so, the heart gets the "active" class and looks red.
  let heartClass = "fav-btn";
  if (favorites.includes(item.id)) {
    heartClass = "fav-btn active";
  }

  // Movie or series? If it is a series, also write the number of seasons.
  let typeText = "Movie";
  if (item.type === "series") {
    typeText = "Series · " + item.seasons + (item.seasons === 1 ? " season" : " seasons");
  }

  return `
    <article class="card" onclick="showDetails(${item.id})">
      <div class="poster-frame"><img class="poster" src="${posterPath}" alt="${item.title} poster">
      <button class="${heartClass}" data-id="${item.id}" onclick="toggleFavorite(event, ${item.id})" aria-label="Favorite ${item.title}" aria-pressed="${favorites.includes(item.id)}">
        <i class="fa-solid fa-heart"></i>
      </button>
      </div><div class="card-body">
        <h3><button class="card-title" type="button">${item.title}</button></h3>
        <p class="card-meta">${item.year} · ${item.genre}</p>
        
        <div class="card-footer">
          <span class="tag">${typeText}</span>
          <span class="rating"><i class="fa-solid fa-star"></i> IMDb ${item.rating}</span>
        </div>
      </div>
    </article>`;
}

// Platform name → address of that platform's website (for the links in the detail window)
const platformLinks = {
  "Netflix": "https://www.netflix.com",
  "Amazon Prime Video": "https://www.primevideo.com",
  "Disney+": "https://www.disneyplus.com",
  "HBO Max": "https://www.hbomax.com",
  "Apple TV+": "https://tv.apple.com",
  "TV+": "https://tvplus.com.tr",
  "TOD": "https://www.todtv.com.tr"
};

// ---------- 1b) DETAIL WINDOW: opens when a card is clicked ----------
// Input: the id of the clicked title. It shows the summary, the cast and the platforms to watch on.
function showDetails(id) {
  // 1) Find the title with this id in the list
  const item = titles.find(t => t.id === id);

  // 2) Where can it be watched? If the platforms list is empty, show a different text.
  let watchText = "Not found on the platforms we track: Netflix, Prime Video, Disney+, HBO Max, Apple TV+, TV+ and TOD.";
  if (item.platforms.length > 0) {
    // Turn each platform name into a link to that platform's website
    watchText = item.platforms.map(name =>
      '<a class="platform-link" href="' + platformLinks[name] + '" target="_blank" rel="noopener">' + name + '</a>'
    ).join("");
  }

  // Trailer link (encodeURIComponent: makes characters like spaces safe to use in a link)
  const trailerLink = "https://www.youtube.com/results?search_query=" + encodeURIComponent(item.title + " trailer");

  // The trailer button opens a YouTube search in a new tab.
  const trailerButton = '<a class="btn btn-outline" href="' + trailerLink + '" target="_blank" rel="noopener"><i class="fa-solid fa-play"></i> Watch trailer</a>';

  // 3) Movie or series?
  let typeText = "Movie";
  if (item.type === "series") {
    typeText = "Series · " + item.seasons + (item.seasons === 1 ? " season" : " seasons");
  }

  // 4) Turn the cast into list items
  const castList = item.cast.map(name => "<li>" + name + "</li>").join("");

  // "Before you watch": show only the facts we really have (runtime, age rating, content notes).
  const infoItems = [];
  if (item.runtime) {
    infoItems.push("<li><strong>Runtime:</strong> " + item.runtime + " min</li>");
  }
  if (item.ageRating) {
    infoItems.push("<li><strong>Age rating:</strong> " + item.ageRating + " (US)</li>");
  }
  if (item.contentNotes) {
    infoItems.push("<li><strong>Content notes:</strong> " + item.contentNotes + "</li>");
  }
  let beforeYouWatch = "";
  if (infoItems.length > 0) {
    beforeYouWatch = '<h3>Before you watch</h3><ul class="info-list">' + infoItems.join("") + "</ul>";
  }

  // "Did you know?": show a fun fact only when this title has one.
  let didYouKnow = "";
  if (item.fact) {
    didYouKnow = '<h3>Did you know?</h3><p class="did-you-know">' + item.fact + "</p>";
  }

  // 5) Fill the inside of the window
  document.getElementById("detail-content").innerHTML = `
    <img class="detail-image" src="${rootPath}assets/images/posters/${item.id}.jpg" alt="${item.title} poster">
    <div class="detail-body">
      <h2>${item.title}</h2>
      <p class="card-meta">${item.year} · ${item.genre} · ${typeText} · <span class="rating"><i class="fa-solid fa-star"></i> <a href="https://www.imdb.com/title/${item.imdbId}/" target="_blank" rel="noopener">IMDb ${item.rating.toFixed(1)}</a></span></p>

      <h3>Summary</h3>
      <p>${item.summary}</p>

      ${beforeYouWatch}

      <h3>Cast</h3>
      <ul class="cast-list">${castList}</ul>

      ${didYouKnow}

      <h3>Where to watch</h3>
      <p class="watch-platforms">${watchText}</p>
      <p class="muted">Click a platform to open its website. Info is for Turkey (November 2026) and can change.</p>
      <div class="detail-buttons">
        <button type="button" class="btn list-action" data-id="${item.id}" aria-pressed="${favorites.includes(item.id)}" onclick="toggleFavorite(event, ${item.id})">${favorites.includes(item.id) ? "Remove from my list" : "Add to my list"}</button>
        ${trailerButton}
      </div>
    </div>`;

  // 6) Open the window
  document.getElementById("detail-dialog").showModal();
}

// "Surprise me" button: picks a random title from the list and opens its detail window
function surpriseMe(pool = titles) {
  if (pool.length === 0) return;
  // Math.random(): a random number between 0 and 1. We multiply it by the list length
  // and round down with Math.floor, so we get an index between 0 and (list length - 1).
  const randomIndex = Math.floor(Math.random() * pool.length);
  showDetails(pool[randomIndex].id);
}

// Close (X) button: closes the window
const dialogClose = document.getElementById("dialog-close");
if (dialogClose) {
  dialogClose.addEventListener("click", () => {
    document.getElementById("detail-dialog").close();
  });
}



// ---------- 2) HOME: show the 5 highest rated titles ----------
const topRatedGrid = document.getElementById("top-rated-grid");

function showTopRated() {
  // Sort a copy of the list by rating, highest first, and take the first 5
  const sorted = [...titles].sort((a, b) => b.rating - a.rating);
  const topFive = sorted.slice(0, 5);

  // Turn each item into a card and write the cards to the page
  topRatedGrid.innerHTML = topFive.map(createCard).join("");
}

if (topRatedGrid) {
  showTopRated();
}


const matchForm = document.getElementById("match-form");
const moodGenres = {
  Comedy: ["Comedy"],
  Mystery: ["Mystery"],
  Adventure: ["Action", "Fantasy", "Adventure"],
  Thriller: ["Thriller", "Horror"]
};

let previousFilters = "";
let nextMatch = 0;

// When the filters change, start again. With the same choice, show the next title.
function findMatch() {
  const choice = matchForm.querySelector("input[name=mood]:checked");
  if (!choice) return;
  const type = document.getElementById("match-type").value;
  const minimum = Number(document.getElementById("match-rating").value);
  const result = document.getElementById("match-results");
  const moodMatches = titles.filter(item =>
    moodGenres[choice.value].includes(item.genre) &&
    (type === "all" || item.type === type)
  );
  const matches = moodMatches.filter(item => item.rating >= minimum);
  matchForm.querySelector('button[type="submit"]').textContent = matches.length > 1 ? "Show another match" : "Find my match";
  matches.sort((a, b) => b.rating - a.rating);
  const filters = [choice.value, type, minimum].join("|");
  if (filters !== previousFilters) {
    nextMatch = 0;
    previousFilters = filters;
  }
  const pick = matches[nextMatch];
  if (!pick) {
    result.textContent = "No match this time. Try another mood or watch type.";
    if (minimum > 0 && moodMatches.length > 0) {
      result.innerHTML = `<p>No title fits these choices at IMDb ${minimum.toFixed(1)} or higher.</p>
        <button class="btn btn-outline" type="button">Try any rating</button>`;
      result.querySelector("button").addEventListener("click", () => {
        document.getElementById("match-rating").value = "0";
        findMatch();
        result.focus();
      });
    }
    return;
  }
  const position = nextMatch + 1;
  nextMatch = (nextMatch + 1) % matches.length;
  const moodLabel = choice.parentElement.textContent.trim();
  const score = minimum > 0 ? " · IMDb " + pick.rating.toFixed(1) + " ≥ " + minimum.toFixed(1) : "";
  result.innerHTML = `
    <article class="tonight-pick">
      <img src="${rootPath}assets/images/posters/${pick.id}.jpg" alt="${pick.title} poster">
      <div><p class="pick-label">Match ${position} of ${matches.length}</p><h2>${pick.title}</h2>
        <p class="card-meta">${pick.year} · ${pick.type} · ${pick.genre}${score}</p>
        <p class="pick-reason"><strong>${moodLabel}.</strong> ${pick.moodNote || pick.summary}</p>
        <button type="button" class="btn btn-outline" onclick="showDetails(${pick.id})">View details</button>
      </div>
    </article>`;

}

if (matchForm) {
  // The click event also runs when the same radio button is pressed again.
  for (const button of matchForm.querySelectorAll("input[name=mood]")) {
    button.addEventListener("click", findMatch);
  }
  for (const select of matchForm.querySelectorAll("select")) {
    select.addEventListener("change", findMatch);
  }
  matchForm.addEventListener("submit", event => {
    event.preventDefault();
    findMatch();
    document.getElementById("match-results").focus();
  });
}
// ---------- 3) DISCOVER: search and filtering ----------
const discoverGrid = document.getElementById("discover-grid");

let selectedType = "all"; // "all", "movie", "series" or "favorites" (My list)
const pageSize = 25;       // number of cards on one page
let currentPage = 1;       // the page the user is looking at (1, 2, 3 ...)

// Make text easy to compare: lowercase and no accents (é becomes e, ç becomes c, İ and ı become i).
// normalize("NFD") splits a letter and its accent, and the replace() removes the accent marks.
function simplify(text) {
  // The last replace() removes punctuation, so "wall-e" finds "WALL·E" and "queens" finds "Queen's".
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().replace(/[^a-z0-9 ]/g, "");
}

// Function that filters the list and shows it on the screen
function updateList() {
  const searchText = simplify(document.getElementById("search-input").value.trim());
  const selectedGenre = document.getElementById("genre-select").value;
  const selectedDuration = document.getElementById("duration-select").value;
  const minimumRating = Number(document.getElementById("rating-select").value);   // 0 means "any rating"
  const selectedPlatform = document.getElementById("platform-select").value;

  // filter: selects the items that match the conditions
  const results = titles.filter(item => {
    // 1) Type button: All, Movies, Series or My list
    let typeMatches = item.type === selectedType;
    if (selectedType === "all") {
      typeMatches = true;
    }
    if (selectedType === "favorites") {
      typeMatches = favorites.includes(item.id);
    }

    // 2) Genre and search box
    const genreMatches = selectedGenre === "all" || item.genre === selectedGenre;
    // The search looks at the title and also at the names in the cast, so "tom hardy" finds his titles.
    const nameMatches = simplify(item.title).includes(searchText) ||
      item.cast.some(actor => simplify(actor).includes(searchText));

    // Minimum IMDb rating: keep only titles with this rating or higher
    const ratingMatches = item.rating >= minimumRating;

    // Platform: "any", or the platform must be in the title's platforms list
    const platformMatches = selectedPlatform === "any" || item.platforms.includes(selectedPlatform);

    // 3) Duration filter: only movies have a runtime, so series are hidden when a duration is chosen.
    let durationMatches = true;
    if (selectedDuration !== "any") {
      durationMatches = false;
      if (item.type === "movie" && item.runtime) {
        if (selectedDuration === "short") {
          durationMatches = item.runtime < 90;                            // under 90 minutes
        }
        if (selectedDuration === "medium") {
          durationMatches = item.runtime >= 90 && item.runtime <= 120;    // 90 to 120 minutes
        }
        if (selectedDuration === "long") {
          durationMatches = item.runtime > 120;                           // over 120 minutes
        }
      }
    }

    // The title stays in the list only if all six checks are true.
    return typeMatches && genreMatches && nameMatches && durationMatches && ratingMatches && platformMatches;
  });

  // Sorting: sort the results by the selected option
  // sort((a, b) => ...): compares two items. If the result is negative, a goes first. If it is positive, b goes first.
  const sortBy = document.getElementById("sort-select").value;
  if (sortBy === "rating") {
    results.sort((a, b) => b.rating - a.rating);            // higher rating first
  }
  if (sortBy === "newest") {
    results.sort((a, b) => b.year - a.year);                // newer first
  }
  if (sortBy === "oldest") {
    results.sort((a, b) => a.year - b.year);                // older first
  }
  if (sortBy === "name") {
    results.sort((a, b) => a.title.localeCompare(b.title)); // alphabetical (A to Z)
  }

  if (results.length === 0) {
    let emptyText = "No titles found. Please try a different filter.";
    if (selectedType === "favorites" && favorites.length === 0) {
      emptyText = "Your list is empty. Click the heart on a card to add it.";
    }
    if (selectedPlatform !== "any") {
      emptyText = "No title on " + selectedPlatform + " matches these filters. Try another platform.";
    }
    if (minimumRating > 0) {
      emptyText = "No title has IMDb " + minimumRating.toFixed(1) + " or higher with these filters. Try a lower rating.";
    }
    if (selectedDuration !== "any" && selectedType === "series") {
      emptyText = "The duration filter works for movies only. Choose Any duration to see series.";
    }
    discoverGrid.innerHTML = `<p class="empty-message">${emptyText}</p>`;
  } else {
    // Pages: with 25 cards per page, 60 results need 3 pages (Math.ceil rounds up).
    // If the current page is too high (for example after a new search), go back to the last page.
    const totalPages = Math.ceil(results.length / pageSize);
    if (currentPage > totalPages) {
      currentPage = totalPages;
    }
    // slice(start, end): take only the results of the current page. Page 2 = results 25 to 49.
    const start = (currentPage - 1) * pageSize;
    discoverGrid.innerHTML = results.slice(start, start + pageSize).map(createCard).join("");
  }
  // When My list is open, pick only from the favorites that match the filters.
  const pickButton = document.getElementById("discover-pick");
  const inMyList = selectedType === "favorites";
  pickButton.querySelector("span").textContent = inMyList ? "Pick from my list" : "Surprise me";
  pickButton.disabled = inMyList && results.length === 0;
  pickButton.onclick = () => surpriseMe(inMyList || minimumRating > 0 || selectedPlatform !== "any" ? results : titles);

  document.getElementById("result-count").textContent = results.length + " titles found";

  // Explain why series disappear while a duration is selected.
  document.getElementById("duration-note").hidden = selectedDuration === "any" || selectedType === "movie";

  showPageButtons(Math.ceil(results.length / pageSize));
}

// Draws the page buttons: Previous, 1, 2, 3 ..., Next. With only one page there is nothing to show.
function showPageButtons(totalPages) {
  const nav = document.getElementById("pagination");
  if (totalPages <= 1) {
    nav.innerHTML = "";
    return;
  }
  let buttons = '<button type="button" class="page-btn" data-page="' + (currentPage - 1) + '"' + (currentPage === 1 ? " disabled" : "") + ' aria-label="Previous page"><i class="fa-solid fa-chevron-left"></i></button>';
  for (let page = 1; page <= totalPages; page++) {
    const isCurrent = page === currentPage;
    buttons += '<button type="button" class="' + (isCurrent ? "page-btn active" : "page-btn") + '" data-page="' + page + '"' + (isCurrent ? ' aria-current="page"' : "") + ' aria-label="Page ' + page + '">' + page + "</button>";
  }
  buttons += '<button type="button" class="page-btn" data-page="' + (currentPage + 1) + '"' + (currentPage === totalPages ? " disabled" : "") + ' aria-label="Next page"><i class="fa-solid fa-chevron-right"></i></button>';
  nav.innerHTML = buttons;
}

// When a filter or the search changes: go back to page 1
function resetList() {
  currentPage = 1;
  updateList();
}

// A page button was clicked: show that page and scroll up to the start of the list
function goToPage(page) {
  currentPage = page;
  updateList();
  document.getElementById("result-count").scrollIntoView({ behavior: "smooth" });
}

if (discoverGrid) {
  const searchInput = document.getElementById("search-input");
  const genreSelect = document.getElementById("genre-select");
  const typeButtons = document.querySelectorAll(".type-btn");

  // Refresh the list when the user changes something
  searchInput.addEventListener("input", resetList);
  genreSelect.addEventListener("change", resetList);
  document.getElementById("sort-select").addEventListener("change", resetList);
  document.getElementById("duration-select").addEventListener("change", resetList);
  document.getElementById("rating-select").addEventListener("change", resetList);
  document.getElementById("platform-select").addEventListener("change", resetList);

  typeButtons.forEach(button => {
    button.addEventListener("click", () => {
      typeButtons.forEach(b => b.classList.remove("selected"));
      button.classList.add("selected");
      selectedType = button.dataset.type;
      resetList();
    });
  });

  // One listener on the whole page-button box: it finds out which button was clicked
  document.getElementById("pagination").addEventListener("click", event => {
    const button = event.target.closest(".page-btn");
    if (button && !button.disabled) {
      goToPage(Number(button.dataset.page));
    }
  });

  // If the user came from the search box in the navbar (discover.html?q=dark), get the word
  const params = new URLSearchParams(window.location.search);
  searchInput.value = params.get("q") || "";

  // Read ?genre=Mystery from the link (the Genre Spotlight on the home page uses it).
  // The genre is selected only if it exists in the genre list.
  const genreFromLink = params.get("genre");
  for (const option of genreSelect.options) {
    if (option.value === genreFromLink) {
      genreSelect.value = genreFromLink;
    }
  }

  updateList();
}


// ---------- 4) BACK TO TOP BUTTON (on all pages) ----------
const topButton = document.getElementById("top-btn");

if (topButton) {
  // Runs every time the page is scrolled: show the button after scrolling more than 400 pixels
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      topButton.classList.add("show");
    } else {
      topButton.classList.remove("show");
    }
  });

  // When the button is clicked, scroll smoothly to the top of the page
  topButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}


// ---------- 5) CONTACT: contact form ----------
const contactForm = document.getElementById("contact-form");

function handleContactForm(event) {
  event.preventDefault(); // Stop the page from reloading

  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();
  document.getElementById("form-result").textContent = "Preview only — " + subject + ": " + message;
}

if (contactForm) {
  contactForm.addEventListener("submit", handleContactForm);
  contactForm.addEventListener("reset", () => { document.getElementById("form-result").textContent = ""; });
}


// ---------- 6) EYE-CATCHING EFFECTS ----------
// a) The menu bar gets a shadow when the page is scrolled down.
const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {
  // toggle: add the "scrolled" class if the page is scrolled more than 20 pixels, remove it if not
  navbar.classList.toggle("scrolled", window.scrollY > 20);
});

// b) Sections appear softly when they come on the screen.
// The first part of the page is skipped (:not(:first-child)), because it is already on the screen.
const sections = document.querySelectorAll("main .section:not(:first-child)");

// The observer watches the sections and tells us when one of them is on the screen
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");   // CSS moves the section into place
    }
  });
});

sections.forEach((section) => {
  section.classList.add("reveal");   // start hidden (see style.css, section 24)
  observer.observe(section);
});
