# SafaPaani – Safe Drinking Water Finder 💧

**Live site:** https://YOUR-USERNAME.github.io/sdg-local-impact/
**Repository:** https://github.com/YOUR-USERNAME/sdg-local-impact

Web Technology (BIT60124) · Assignment 1 · Phoenix College of Management
Student: YOUR NAME · Roll no: ___

## SDG and problem

**SDG 6 – Clean water and sanitation.** Target 6.1: safe and affordable drinking water for all by 2030.

In Baneshwor and Sinamangal (KMC wards 9, 10, 31, 32), KUKL tap water comes only a few days a week, and in the dry season even less. Most families buy 20-litre jars or book tankers, but:

- prices for the same 20 litres range from free (stone spouts) to Rs 60 (branded jars),
- not every jar refill shop has a quality certificate,
- nobody knows which shops deliver or are open on Saturday.

The Kathmandu Valley needs around 400 million litres a day in the dry season, while supply stays below 100 million litres ([The Kathmandu Post, 2018](https://kathmandupost.com/miscellaneous/2018/09/22/parched-city)).

## Who it helps

Families, students in rented rooms, and small hostels or restaurants in these wards who need to choose drinking water that is **safe** and **cheap**.

## Features

| Feature | Where in the code |
|---|---|
| Data loaded from `data.json` with `fetch()` | `loadData()` in script.js |
| One card (`<article>`) per record, built with template literals | `cardTemplate()`, `renderCards()` |
| Live search (name, tole, type, ignores case) | `matchesSearch()` |
| Filter by type, works together with search | `matchesType()`, `getVisibleRecords()` |
| Sort by price, cheapest or most expensive first | `sortByPrice()` |
| Summary panel with `reduce` (count, average price, certified, delivery) | `calculateSummary()` |
| Favourites saved in `localStorage` | `toggleFavourite()` |
| "Report a new place" form with JS validation, saved in `localStorage` | `validateForm()`, `handleFormSubmit()` |
| Event delegation: one click listener on the card container | `handleCardClick()` |
| Friendly messages for no results and for data load failure | `renderCards()`, `showLoadError()` |
| ⭐ CSS-only bar chart of prices | `renderChart()` |
| ⭐ Dark mode remembered in `localStorage` | `toggleTheme()` |
| ⭐ Shareable filtered URL (`?type=Tanker&sort=asc`) with `URLSearchParams` | `readUrlParams()`, `updateUrl()` |

Layout: Flexbox for the header and nav, Grid for the controls, summary, cards and form. Mobile first, with media queries at 480, 640, 900 and 1024 px, and fluid text sizes with `clamp()`. Tested from 320 px to 1440 px with no sideways scrolling.

Icons: [Lucide](https://lucide.dev) (ISC licence), copied as plain SVG `<symbol>`s into `images/icons.svg` and drawn with `<svg><use href="images/icons.svg#heart"></use></svg>`. No icon library or font is loaded.

## Files

```
index.html   page structure (semantic HTML5)
style.css    all styles, colour variables, media queries
script.js    all behaviour (ES6+)
data.json    15 records I collected
images/      logo.svg (drawn by hand), icons.svg (Lucide icon sprite)
sources.md   where each record came from
NETWORK.md   Unit 1 analysis of the live site
AI_LOG.md    how I used AI
lighthouse.png  Lighthouse report of the live site
```

## Run it locally

`fetch()` does not work when you double-click `index.html`. Open the folder in VS Code and use the **Live Server** extension, or run `python -m http.server` and open http://localhost:8000.
