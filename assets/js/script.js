// ===================================================================
// SCRIPT.JS — All the JavaScript code of the site
// The data comes from the "titles" list in data.js.
// Each section first checks "is this element on this page?",
// because the same file is loaded on every page.
// ===================================================================

// Pages in the "pages" folder write data-root="../" on <body>, so the poster paths work there too.
const rootPath = document.body.dataset.root || "";


// ---------- MENU: open and close the menu on small screens ----------
const menuToggle = document.querySelector(".menu-toggle");
const navbar = document.querySelector(".navbar");
menuToggle.hidden = false;   // without JavaScript the button stays hidden and the links stay visible
navbar.classList.add("menu-closed");   // the menu starts closed (CSS hides it on small screens)

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  if (isOpen) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "Menu";
    navbar.classList.add("menu-closed");
  } else {
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.textContent = "Close";
    navbar.classList.remove("menu-closed");
  }
});

// Close the menu after a link is chosen.
document.getElementById("menu-links").addEventListener("click", event => {
  if (event.target.tagName === "A" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.click();
  }
});

// The Escape key closes the open menu.
document.addEventListener("keydown", event => {
  const menuIsOpen = menuToggle.getAttribute("aria-expanded") === "true";
  if (event.key === "Escape" && menuIsOpen) {
    menuToggle.click();
    menuToggle.focus();
  }
});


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


// ---------- SHARED HELPERS ----------
// "Movie" for a movie, "1 season" or "5 seasons" for a series
function typeText(item) {
  if (item.type === "movie") {
    return "Movie";
  }
  if (item.seasons === 1) {
    return "1 season";
  }
  return item.seasons + " seasons";
}

// The path of a poster: each poster is named with the id of the title (posters/poster-21.jpg)
function posterPath(item) {
  return rootPath + "assets/images/posters/poster-" + item.id + ".jpg";
}


// ---------- 0) FAVORITES: "My list" ----------
// localStorage: the small memory of the browser. The data stays even after the page is closed.
// Every user has a separate browser, so everyone's list is private.
// localStorage can only store text. So we turn the list into text with JSON.stringify
// when we save it, and back into a list with JSON.parse when we read it.
// readSavedList() gives an empty list if there is no saved data yet or the data is broken.
let favorites = readSavedList("favorites");

// Keep only the ids that still exist in data.js (a title may be removed one day).
const allIds = titles.map(item => item.id);
favorites = favorites.filter(id => allIds.includes(id));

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
    // The big button in the detail window also changes its text
    if (button.classList.contains("list-action")) {
      button.textContent = listButtonText(isFavorite);
    }
  });

  // 4) If "My list" is open on the Discover page, refresh the list
  if (discoverGrid && selectedType === "favorites") {
    updateList();
  }
}


// The text of the big "my list" button in the detail window
function listButtonText(isFavorite) {
  if (isFavorite) {
    return "Remove from my list";
  }
  return "Add to my list";
}


// ---------- 1) SHARED FUNCTION: creates a card for a movie/series ----------
// Input: one item from the list. Output: the HTML card of that item (as text).
function createCard(item) {
  // Is this title in the favorites? If so, the heart gets the "active" class and turns green.
  const isFavorite = favorites.includes(item.id);
  let heartClass = "fav-btn";
  if (isFavorite) {
    heartClass = "fav-btn active";
  }

  return `
    <article class="card" onclick="showDetails(${item.id})">
      <div class="poster-frame">
        <img class="poster" src="${posterPath(item)}" alt="${item.title} poster" loading="lazy" width="342" height="513">
        <button class="${heartClass}" type="button" data-id="${item.id}" onclick="toggleFavorite(event, ${item.id})" aria-label="Favorite: ${item.title}" aria-pressed="${isFavorite}">
          <i class="fa-solid fa-heart" aria-hidden="true"></i>
        </button>
      </div>
      <h3><button class="card-title" type="button">${item.title}</button></h3>
      <p class="card-meta"><span>${item.year}</span><span>${item.genre}</span></p>
      <p class="card-foot"><span>${typeText(item)}</span><span class="rating">IMDb ${item.rating.toFixed(1)}</span></p>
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

// The names of the six moods, as the visitor sees them (the keys are the values in data.js)
const moodNames = {
  Comedy: "Make me laugh",
  Mystery: "Keep me guessing",
  Adventure: "Take me on an adventure",
  Thriller: "Keep me on edge",
  Think: "Make me think",
  Heart: "Touch my heart"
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
  const trailerButton = '<a class="btn btn-outline" href="' + trailerLink + '" target="_blank" rel="noopener"><i class="fa-solid fa-play" aria-hidden="true"></i> Watch trailer on YouTube</a>';

  // 3) Turn the cast into list items
  const castList = item.cast.map(name => "<li>" + name + "</li>").join("");

  // "Before you watch": show only the facts we really have (runtime and age rating).
  const infoItems = [];
  if (item.runtime) {
    infoItems.push("<li><strong>Runtime:</strong> " + item.runtime + " min</li>");
  }
  if (item.ageRating) {
    infoItems.push("<li><strong>Age rating:</strong> " + item.ageRating + " (US)</li>");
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

  // The moods of this title, each one in a span (the same look as the year and genre line)
  const moodList = item.moods.map(mood => "<span>" + moodNames[mood] + "</span>").join("");

  // 4) Is it in my list? The button text and colour depend on it.
  const isFavorite = favorites.includes(item.id);
  let listButtonClass = "btn list-action";
  if (isFavorite) {
    listButtonClass = "btn list-action active";
  }

  // 5) Fill the inside of the window
  document.getElementById("detail-content").innerHTML = `
    <img class="detail-image" src="${posterPath(item)}" alt="${item.title} poster" width="342" height="513">
    <div class="detail-body">
      <h2>${item.title}</h2>
      <p class="card-meta"><span>${item.year}</span><span>${item.genre}</span><span>${typeText(item)}</span><a class="rating" href="https://www.imdb.com/title/${item.imdbId}/" target="_blank" rel="noopener">IMDb ${item.rating.toFixed(1)}</a></p>

      <h3>Summary</h3>
      <p>${item.summary}</p>

      <h3>Tonight's mood</h3>
      <p class="card-meta">${moodList}</p>
      <p class="pick-note">${item.moodNote}</p>

      ${beforeYouWatch}

      <h3>Cast</h3>
      <ul class="cast-list">${castList}</ul>

      ${didYouKnow}

      <h3>Where to watch</h3>
      <p class="watch-platforms">${watchText}</p>
      <p class="muted">Click a platform to open its website. Info is for Turkey (November 2026) and can change.</p>
      <div class="detail-buttons">
        <button type="button" class="${listButtonClass}" data-id="${item.id}" aria-pressed="${isFavorite}" onclick="toggleFavorite(event, ${item.id})">${listButtonText(isFavorite)}</button>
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



// ---------- 2) HOME: the 5 highest rated titles, as a numbered list ----------
const topRatedGrid = document.getElementById("top-rated-grid");

function showTopRated() {
  // Sort a copy of the list by rating, highest first, and take the first 5
  const sorted = [...titles].sort((a, b) => b.rating - a.rating);
  const topFive = sorted.slice(0, 5);

  // One row for each title: rank number, small poster, name, year and rating.
  // map() also gives the position (index), so the first row gets number 1.
  topRatedGrid.innerHTML = topFive.map((item, index) => `
    <li class="top-row" onclick="showDetails(${item.id})">
      <span class="top-rank">${index + 1}</span>
      <img src="${posterPath(item)}" alt="" width="342" height="513">
      <div>
        <h3><button class="card-title" type="button">${item.title}</button></h3>
        <p class="card-meta"><span>${item.year}</span><span>${item.genre}</span><span>${typeText(item)}</span></p>
      </div>
      <span class="rating">IMDb ${item.rating.toFixed(1)}</span>
    </li>`).join("");
}

if (topRatedGrid) {
  showTopRated();
}


// ---------- 2b) HOME: the mood form ----------
const matchForm = document.getElementById("match-form");

let previousFilters = "";   // the choices of the last search, as one text
let nextMatch = 0;          // which title of the list we show next (0 = the first)

// Input: the mood, movie/series and minimum rating from the form.
// Process: keep the titles that fit, sort them by rating.
// Output: one title card. The same choice again shows the next title.
function findMatch() {
  // 1) Read the choices of the form
  const choice = matchForm.querySelector("input[name=mood]:checked");
  if (!choice) {
    return;   // no mood chosen yet
  }
  const mood = choice.value;
  const type = document.getElementById("match-type").value;
  const minimum = Number(document.getElementById("match-rating").value);
  const result = document.getElementById("match-results");

  // 2) Titles of this mood (and of the chosen type), then only the ones with a high enough rating
  // Every title has its own list of moods in data.js, for example moods: ["Heart", "Think"]
  const moodMatches = titles.filter(item => {
    const moodFits = item.moods.includes(mood);
    const typeFits = type === "all" || item.type === type;
    return moodFits && typeFits;
  });
  const matches = moodMatches.filter(item => item.rating >= minimum);
  matches.sort((a, b) => b.rating - a.rating);   // highest rating first

  // 3) With more than one title, the main button offers the next one
  const submitButton = matchForm.querySelector('button[type="submit"]');
  if (matches.length > 1) {
    submitButton.textContent = "Show another match";
  } else {
    submitButton.textContent = "Find my match";
  }

  // 4) New choices: start again from the first title
  const filters = mood + "|" + type + "|" + minimum;
  if (filters !== previousFilters) {
    nextMatch = 0;
    previousFilters = filters;
  }

  // 5) Nothing fits: explain why
  if (matches.length === 0) {
    showNoMatch(result, minimum, moodMatches.length);
    return;
  }

  // 6) Show this title, then move the counter to the next one
  const pick = matches[nextMatch];
  const position = nextMatch + 1;
  nextMatch = nextMatch + 1;
  if (nextMatch === matches.length) {
    nextMatch = 0;   // after the last title, start again from the first
  }

  const moodLabel = choice.parentElement.textContent.trim();
  // Show the rating limit only when the visitor chose one
  let limitText = "";
  if (minimum > 0) {
    limitText = "<span>Your limit: IMDb " + minimum.toFixed(1) + "+</span>";
  }

  result.innerHTML = `
    <article class="tonight-pick">
      <img src="${posterPath(pick)}" alt="${pick.title} poster" width="342" height="513">
      <div class="pick-text">
        <p class="pick-mood">${moodLabel}</p>
        <h2>${pick.title}</h2>
        <p class="card-meta"><span>${pick.year}</span><span>${typeText(pick)}</span><span>${pick.genre}</span></p>
        <p class="pick-rating"><i class="fa-solid fa-star" aria-hidden="true"></i> IMDb ${pick.rating.toFixed(1)}</p>
        <p class="pick-note">${pick.moodNote || pick.summary}</p>
        <p class="pick-count"><span>Match ${position} of ${matches.length}</span>${limitText}</p>
        <button type="button" class="btn btn-outline" onclick="showDetails(${pick.id})">Details and my list</button>
      </div>
    </article>`;
}

// The message when no title fits. If only the rating is too high, offer "Try any rating".
function showNoMatch(result, minimum, moodTitleCount) {
  if (minimum > 0 && moodTitleCount > 0) {
    result.innerHTML = `<div class="pick-empty"><h2>No match at IMDb ${minimum.toFixed(1)}+</h2>
      <p>There are titles for this mood, but none with a rating this high.</p>
      <button class="btn" type="button">Try any rating</button></div>`;
    // The button removes only the rating limit; the mood and the type stay the same
    result.querySelector("button").addEventListener("click", () => {
      document.getElementById("match-rating").value = "0";
      findMatch();
      result.focus();
    });
  } else {
    result.innerHTML = `<div class="pick-empty"><h2>No match this time</h2>
      <p>Try another mood or choose "Movie or series".</p></div>`;
  }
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
    event.preventDefault();   // stop the page from reloading
    findMatch();
    document.getElementById("match-results").focus();
  });
}


// ---------- 3) DISCOVER: search and filtering ----------
const discoverGrid = document.getElementById("discover-grid");

let selectedType = "all"; // "all", "movie", "series" or "favorites" (My list)
const pageSize = 25;       // number of cards on one page
let currentPage = 1;       // the page the user is looking at (1, 2, 3 ...)

// Special letters and the plain letter we use instead (Turkish letters and the accents in our names)
const plainLetters = {
  "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u",
  "â": "a", "î": "i", "û": "u",
  "á": "a", "à": "a", "ä": "a", "å": "a",
  "é": "e", "è": "e", "ê": "e", "ë": "e",
  "í": "i", "ó": "o", "ō": "o", "ú": "u",
  "ñ": "n", "ń": "n"
};

// Make text easy to compare: small letters, no accents, no punctuation.
// So "icerde" finds "İçerde", "leon" finds "Léon" and "wall-e" finds "WALL·E".
function simplify(text) {
  const lower = text.toLowerCase();
  let simple = "";
  for (const letter of lower) {
    if (plainLetters[letter]) {
      simple += plainLetters[letter];      // a special letter: use the plain one
    } else if ("abcdefghijklmnopqrstuvwxyz0123456789 ".includes(letter)) {
      simple += letter;                    // a normal letter, a number or a space: keep it
    }
    // anything else (' - : · and the dot of İ) is left out
  }
  return simple;
}

// Function that filters the list and shows it on the screen
function updateList() {
  const searchText = simplify(document.getElementById("search-input").value.trim());
  const selectedMood = document.getElementById("mood-select").value;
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

    // 2) Mood, genre and search box
    // Mood: "all", or the mood must be in the title's moods list (the same check as on the home page)
    const moodMatches = selectedMood === "all" || item.moods.includes(selectedMood);
    const genreMatches = selectedGenre === "all" || item.genre === selectedGenre;
    // The search looks at the title and also at the names in the cast, so "tom hardy" finds his titles.
    const nameMatches = simplify(item.title).includes(searchText) ||
      item.cast.some(actor => simplify(actor).includes(searchText));

    // Minimum IMDb rating: keep only titles with this rating or higher
    const ratingMatches = item.rating >= minimumRating;

    // Platform: "any", or the platform must be in the title's platforms list
    const platformMatches = selectedPlatform === "any" || item.platforms.includes(selectedPlatform);

    // 3) Runtime filter (see durationFits below)
    const durationMatches = durationFits(item, selectedDuration);

    // The title stays in the list only if all seven checks are true.
    return typeMatches && moodMatches && genreMatches && nameMatches && durationMatches && ratingMatches && platformMatches;
  });

  // 4) Sort the results by the option in the "Sort by" box
  sortResults(results, document.getElementById("sort-select").value);

  const totalPages = Math.ceil(results.length / pageSize);

  if (results.length === 0) {
    const emptyText = emptyMessage(selectedDuration, minimumRating, selectedPlatform);
    discoverGrid.innerHTML = `<p class="empty-message">${emptyText}</p>`;
  } else {
    // Pages: with 25 cards per page, 60 results need 3 pages (Math.ceil rounds up).
    // If the current page is too high (for example after a new search), go back to the last page.
    if (currentPage > totalPages) {
      currentPage = totalPages;
    }
    // slice(start, end): take only the results of the current page. Page 2 = results 25 to 49.
    const start = (currentPage - 1) * pageSize;
    discoverGrid.innerHTML = results.slice(start, start + pageSize).map(createCard).join("");
  }
  // The random button: in My list it picks only from my favorites that match the filters.
  const pickButton = document.getElementById("discover-pick");
  const inMyList = selectedType === "favorites";
  if (inMyList) {
    pickButton.querySelector("span").textContent = "Pick from my list";
  } else {
    pickButton.querySelector("span").textContent = "Surprise me";
  }
  // Pick only from the filtered list. With no results, the button is disabled.
  pickButton.disabled = results.length === 0;
  pickButton.onclick = () => surpriseMe(results);

  let countText = results.length + " titles found";
  if (results.length === 1) {
    countText = "1 title found";
  }
  document.getElementById("result-count").textContent = countText;

  // Explain why series disappear while a duration is selected.
  document.getElementById("duration-note").hidden = selectedDuration === "any" || selectedType === "movie";

  showPageButtons(totalPages);
}

// Runtime filter. Input: one title and the value of the runtime box ("any", "short", "medium" or "long").
// Output: true if the title stays in the list, false if it is hidden.
// Only movies have a runtime, so series are hidden when a runtime is chosen.
// short = under 90 minutes, medium = 90 to 120 minutes, long = over 120 minutes.
function durationFits(item, duration) {
  // No runtime chosen: every title stays
  if (duration === "any") {
    return true;
  }
  // A runtime is chosen: series and titles without a runtime are hidden
  if (item.type !== "movie" || !item.runtime) {
    return false;
  }
  if (duration === "short") {
    return item.runtime < 90;
  }
  if (duration === "medium") {
    return item.runtime >= 90 && item.runtime <= 120;
  }
  return item.runtime > 120;   // "long"
}

// Sorts the results. sort((a, b) => ...) compares two titles:
// a negative answer puts a first, a positive answer puts b first.
function sortResults(results, sortBy) {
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
}

// The text when no title fits. The most helpful message wins (the checks go from top to bottom).
function emptyMessage(selectedDuration, minimumRating, selectedPlatform) {
  if (selectedDuration !== "any" && selectedType === "series") {
    return "The runtime filter works for movies only. Choose Any runtime to see series.";
  }
  if (minimumRating > 0) {
    return "No title has IMDb " + minimumRating.toFixed(1) + " or higher with these filters. Try a lower rating.";
  }
  if (selectedPlatform !== "any") {
    return "No title on " + selectedPlatform + " matches these filters. Try another platform.";
  }
  if (selectedType === "favorites" && favorites.length === 0) {
    return "Your list is empty. Click the heart on a card to add it.";
  }
  return "No titles found. Please try a different filter.";
}

// Draws the page buttons: Previous, 1, 2, 3 ..., Next. With only one page there is nothing to show.
function showPageButtons(totalPages) {
  const nav = document.getElementById("pagination");
  if (totalPages <= 1) {
    nav.innerHTML = "";
    return;
  }

  const previousIcon = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';
  const nextIcon = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';

  let buttons = arrowButton(currentPage - 1, previousIcon, "Previous page", currentPage === 1);
  for (let page = 1; page <= totalPages; page++) {
    buttons += numberButton(page);
  }
  buttons += arrowButton(currentPage + 1, nextIcon, "Next page", currentPage === totalPages);
  nav.innerHTML = buttons;
}

// The Previous or Next button. It is disabled on the first or the last page.
function arrowButton(page, icon, label, isDisabled) {
  let disabledText = "";
  if (isDisabled) {
    disabledText = " disabled";
  }
  return `<button type="button" class="page-btn" data-page="${page}" aria-label="${label}"${disabledText}>${icon}</button>`;
}

// A button with a page number. The current page gets the "active" class.
function numberButton(page) {
  if (page === currentPage) {
    return `<button type="button" class="page-btn active" data-page="${page}" aria-label="Page ${page}" aria-current="page">${page}</button>`;
  }
  return `<button type="button" class="page-btn" data-page="${page}" aria-label="Page ${page}">${page}</button>`;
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
  // Each filter starts again from page 1.
  for (const select of document.querySelectorAll(".filters select")) {
    select.addEventListener("change", resetList);
  }

  typeButtons.forEach(button => {
    button.addEventListener("click", () => {
      typeButtons.forEach(b => {
        const isSelected = b === button;
        b.classList.toggle("selected", isSelected);
        b.setAttribute("aria-pressed", String(isSelected));
      });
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
  const firstName = document.getElementById("first-name").value.trim();
  const surname = document.getElementById("surname").value.trim();
  const result = document.getElementById("form-result");

  // trim() removes the spaces. If a field is empty now, show a message instead of the preview.
  if (firstName === "" || surname === "" || subject === "" || message === "") {
    result.textContent = "Please fill in all fields.";
    result.classList.add("error");
    return;
  }

  // Nothing is sent: we only show the suggestion under the form.
  result.classList.remove("error");
  result.textContent = "Preview (not sent). " + firstName + " " + surname + " suggests " + subject + ": " + message;
}

if (contactForm) {
  contactForm.addEventListener("submit", handleContactForm);
  // The Clear button also removes the preview
  contactForm.addEventListener("reset", () => {
    document.getElementById("form-result").textContent = "";
  });
}
