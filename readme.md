# What to Watch Tonight?

A simple movie and TV series guide. This is an individual project for MIS2001 Web Design at Haliç University.

## What does it do?

Choose your mood, a movie or series, and a minimum IMDb rating. The website shows one title for your evening. Click "Show another match" to see the next title.

You can also search 125 titles on the Discover page. Use filters, open the details, or save a title to My list. Your list stays in your browser. The contact form shows a preview only. It does not send a message.

## Open the website

Download or copy the whole project folder. If you have the ZIP file, extract it first (right-click, Extract All). Do not open index.html from inside the ZIP: the styles and posters will be missing. Then open [index.html](index.html) in your browser. No install or build step is needed. You can also use a local web server.

Google Fonts, Font Awesome and Google Maps need an internet connection. Posters are local files.

## Files

- index.html: home page and mood form
- pages/: Discover, About and Contact
- assets/css/style.css: shared design
- assets/js/script.js: page actions
- assets/js/data.js: movie and series data
- assets/images/: TMDB logo and posters (poster-1.jpg, poster-2.jpg ...)
- assets/icons/: site icon
- [brief.md](brief.md): project purpose and course requirements
- team-members.txt: the names of the team members

## How the design works

The home page header has a paper cinema ticket with three posters. CSS Grid puts the posters next to each other. When you pick a mood, JavaScript replaces the ticket with one title: its poster, its name and a short watching note.

Top rated is a numbered list, not a row of cards. Discover keeps a poster grid, because it is easy to scan.

The site looks like a dark cinema: a black base, off-white text, red for important buttons and your choices, and green for favorites. A dark curtain opens on the home page, and posters move slowly on the walls behind the headings. On phones the menu opens with a button, and the back-to-top button is below the footer, so it does not cover the text.

The website uses plain HTML, CSS and JavaScript. It has no framework or build tools.

## Credits

Ratings come from IMDb data. Posters and other movie details come from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. Movie posters and other third-party material belong to their owners.

Platform information is for Turkey and was checked in November 2026. It may change. Unknown values are not shown. Claude and OpenAI Codex helped during development.

## Version

2026-12-07: two new moods (Make me think, Touch my heart); every title has its own one or two moods, so all 125 titles can be suggested; Discover has a mood filter and the detail window shows the moods and the tip; short lowercase English file names (poster-1.jpg, readme.md); the contact form does not accept empty fields.
