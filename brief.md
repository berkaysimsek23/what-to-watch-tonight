# Project Brief: What to Watch Tonight?

**Course:** MIS2001 Web Design, Haliç University
**Student:** Berkay Şimşek, individual project
**Website:** *What to Watch Tonight?*, a mood-based movie and TV series guide

## 1. Purpose

Choosing what to watch takes longer than watching. People scroll through long catalogues and still cannot decide.

This website solves one problem: **"What should I watch tonight?"** The visitor picks a mood, and the site suggests **one** movie or series with a short, spoiler-free tip on what to notice while watching. Visitors who want to browse can use the Discover page.

## 2. Target audience

- University students and young adults who watch movies and series in the evening and want a quick, personal suggestion.
- Visitors who do not want to read long lists or compare many titles.
- English-speaking users. All content and code comments are in English.

## 3. Design requirements

| Requirement | Decision |
|---|---|
| Mood | The printed programme of a small cinema: calm, dark and easy to read in the evening. Thin lines and clear headings separate the parts, not boxes |
| Colors | Black base (`#101113`), dark grey surfaces (`#1b1d20`), off-white text (`#f2f0eb`), red (`#d7263d`) for important buttons and choices, green (`#3ccf7a`) only for favorites and success; the posters bring the other colors. Color is never the only sign: choices also show a check mark or text |
| Motion | Short CSS animations (curtain on the home page, rising headline and pick card, red film strip, slow poster wall) and hover effects; all of them stop with the system setting "reduce motion" |
| Typography | Google Fonts: Big Shoulders (tall cinema-sign headings), Schibsted Grotesk (body text), Newsreader italic (the short watching notes) |
| Images | Real movie and series posters. A paper cinema ticket with three posters is the image of the home page header. Every poster has the same 2:3 shape |
| Layout | CSS Flexbox for rows (navbar, buttons) and CSS Grid for cards and page sections |
| Consistency | The same navbar, footer, colors and button styles on every page |
| Responsive | Desktop, tablet and phone layouts (media queries); a menu button on small screens; checked down to 375 px wide with no horizontal scrolling |
| Accessibility | Semantic HTML, labels on form fields, alt text on images, visible focus outline, readable contrast |

## 4. Pages

| Page | File | Content |
|---|---|---|
| Home | `index.html` | Navigation bar, header with the mood form and a recommendation card, "Top rated" section, "Mystery Night" genre spotlight, "How it works" section, footer |
| Discover | `pages/discover.html` | All 125 titles as cards, with search, filters, sorting and page numbers |
| About (corporate page) | `pages/about.html` | Why the website exists, the mission and quick facts |
| Contact | `pages/contact.html` | Address and e-mail with icons, a contact form, and a Google Maps `<iframe>` |

The navigation bar is the same on all pages. It links to the other pages and to sections of the home page, and it has a search box and social media icons. It stays at the top while the user scrolls (`position: sticky`) and the links have a hover state.

## 5. Interactive features (JavaScript)

All code is in `assets/js/script.js` (plain JavaScript, no libraries).

- **Mood recommendation (home page form):** the visitor chooses one of six moods (*Make me laugh*, *Keep me guessing*, *Take me on an adventure*, *Keep me on edge*, *Make me think*, *Touch my heart*). Every title has its own one or two moods (the `moods` field in `data.js`), so every title can be suggested, a watch type (movie or series) and a minimum IMDb rating. `findMatch()` selects the titles whose `moods` list has the chosen mood, filters them, sorts them by rating and shows one. Pressing the mood again (or "Show another match") shows the next title. If no title fits the rating, a "Try any rating" button keeps the other choices and searches again.
- **Title-specific watching tip:** all 125 titles have their own short, spoiler-free tip (`moodNote` in `assets/js/data.js`).
- **Discover filters:** `updateList()` filters the list by title or actor name, mood, genre, runtime, platform and minimum IMDb rating, sorts it, and shows 25 titles per page with page buttons.
- **My list:** a heart button on every card saves favorites in the browser (`localStorage`). "My list" shows only the favorites.
- **Surprise me:** opens a random title.
- **Detail window:** a `<dialog>` with the summary, the title's moods and its watching tip, runtime and age rating, cast, a fun fact (for some titles), the streaming platforms in Turkey (with links) and a trailer search link.
- **Contact form:** `handleContactForm()` reads the form and shows a preview on the page. Nothing is sent, because the project has no back-end.
- **Mobile menu and back-to-top button.**

## 6. Content and data

- **125 titles:** 68 movies and 57 TV series in 13 genres, from 1942 to 2026. All titles are stored as one list of objects in `assets/js/data.js`. The cards, filters, recommendations and detail windows are all built from this list, so a new title needs one new object and no other code change.
- **Sources:** IMDb ratings come from the official IMDb ratings dataset (checked in November 2026). Posters, cast, runtime, age rating and country come from TMDB. The summaries are rewritten in simple English. The footer shows the TMDB credit.
- **Honest data rule:** if a value is unknown it is `null` and the page hides it. Nothing is invented.
- **Platforms:** the streaming information is for Turkey (November 2026) and can change. The site tracks seven platforms: Netflix, Prime Video, Disney+, HBO Max, Apple TV+, TV+ and TOD.

## 7. Project requirements checklist

| Requirement | Where |
|---|---|
| Home page and at least three more pages (corporate and contact included) | 4 pages |
| Navigation bar, header, at least two content sections, footer | `index.html` |
| Semantic HTML | `header`, `nav`, `main`, `section`, `article`, `footer` |
| Flexbox or Grid | `assets/css/style.css` |
| Fixed or sticky navigation bar with links, search bar, social icons, hover | all pages |
| Contact page with icons, form and `<iframe>` map | `pages/contact.html` |
| Shared `style.css` | `assets/css/style.css` (an internal `<style>` block and an inline style are also shown on `pages/about.html`) |
| Responsive design | media queries in `assets/css/style.css` |
| Google Fonts, Font Awesome, favicon | Big Shoulders, Schibsted Grotesk and Newsreader, Font Awesome 6, `assets/icons/favicon.svg` |
| Interactive feature with a form and a JavaScript function | the mood form (`findMatch()`) and the contact form (`handleContactForm()`) |
| No prebuilt template, own content | all HTML, CSS, JavaScript and text were written for this project |

## 8. What makes this website different

- It gives **one personal suggestion** instead of a long catalogue. The idea is a recommendation, not a database.
- Each title has a **hand-written watching tip** for its mood, so the answer to "why this title?" is specific.
- The mood choice, the watch type and the rating limit work **together**, and the site explains when nothing fits instead of showing an empty page.
- The Discover page is secondary: it exists for visitors who want to look around.

## 9. Folder structure and how to run

```
what-to-watch-tonight/
index.html, brief.md, readme.md, team-members.txt
pages/discover.html, pages/about.html, pages/contact.html
assets/css/style.css
assets/js/script.js
assets/js/data.js
assets/icons/favicon.svg
assets/images/ (TMDB logo and posters/ with 125 posters: poster-1.jpg, poster-2.jpg ...)
```

File names are short, lowercase English words with hyphens, and they start with a letter. All links are relative, so the folder works on any computer. Open `index.html` in a browser. **An internet connection is needed** for Google Fonts, Font Awesome and the Google Maps `<iframe>`; posters are local files.

## 10. Limits

- Favorites are saved only in the visitor's browser (there is no account or server).
- The contact form shows a preview and does not send the message.
- The runtime filter works for movies only, because a series has no single runtime.
- The trailer button opens a YouTube search in a new tab.

## 11. Use of AI tools

AI tools (Claude and OpenAI Codex) were used during development, as the course guidelines allow. The student reviewed the code and can explain how each part works.
