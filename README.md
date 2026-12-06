# What to Watch Tonight?

A simple movie and TV series guide. This is an individual project for MIS2001 Web Design at Haliç University.

## What does it do?

Choose your mood, a movie or series, and a minimum IMDb rating. The website shows one title for your evening. Click "Show another match" to see the next title.

You can also search 125 titles on the Discover page. Use filters, open the details, or save a title to My list. Your list stays in your browser. The contact form shows a preview only. It does not send a message.

## Open the website

Download or copy the whole project folder. Open [index.html](index.html) in your browser. No install or build step is needed. You can also use a local web server.

Google Fonts, Font Awesome and Google Maps need an internet connection. Posters are local files.

## Files

- index.html: home page and mood form
- pages/: Discover, About and Contact
- assets/css/style.css: shared design
- assets/js/script.js: page actions
- assets/js/data.js: movie and series data
- assets/images/: posters and TMDB logo
- assets/icons/: site icon

## How the design works

The home page uses three posters to make a cinema ticket. Flexbox puts the posters next to each other. CSS rotates the side posters. JavaScript replaces the ticket with a matching title.

The contact page uses two panels. On small screens, the panels are below each other. The back-to-top button is below the footer on phones, so it does not cover the text.

The dark background feels like a small cinema. Ice blue marks the main actions. The light blue ticket looks like paper. Ratings use a soft gold star, so they do not compete with the buttons.

The website uses plain HTML, CSS and JavaScript. It has no framework or build tools.

## Credits

Ratings come from IMDb data. Posters and other movie details come from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB. Movie posters and other third-party material belong to their owners.

Platform information is for Turkey and was checked in November 2026. It may change. Unknown values are not shown. Claude and OpenAI Codex helped during development.

## Version

2026-12-03-v5: refresh the ice-blue cinema ticket icon in every browser tab.

