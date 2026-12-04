# FocusBoard (Vanilla JS)

A clean, accessible task manager built with **plain JavaScript (ES6+)**, **HTML5** and **CSS3**. No frameworks, no build tools, no dependencies. I built it to practice DOM manipulation, event handling and responsive styling from scratch.

**Live demo:** https://leosalazarv18.github.io/focusboard/

![FocusBoard screenshot](./screenshot.png)

## Features

- Add, edit, complete and delete tasks
- Priority levels (low, medium, high) shown as colored badges
- Filter by All / Active / Done, plus live search
- Progress bar showing how many tasks are completed
- Light and dark theme (starts with your system preference)
- Data saved in the browser with `localStorage`, so it survives refreshes
- Responsive layout (desktop and mobile)
- Keyboard friendly and screen-reader friendly (labels, ARIA attributes, visible focus)

## Tech stack

| Technology | How it is used |
| --- | --- |
| **JavaScript (ES6+)** | DOM API, event delegation, array methods (`map`, `filter`, `find`), `localStorage`, template literals |
| **HTML5** | Semantic elements (`header`, `main`, `section`, `footer`), `<template>`, forms, labels, `hidden` attribute |
| **CSS3** | Custom properties, Grid, Flexbox, media queries, dark theme |

## What I practiced

- **State → render pattern:** all data lives in one `state` object, and `render()` redraws the page from it.
- **The `<template>` element:** each task is cloned from a blueprint in the HTML instead of building long strings of markup.
- **Event delegation:** one click listener and one change listener on the list handle every task, even ones added later.
- **Safe DOM updates:** user text is inserted with `textContent`, never `innerHTML`, which prevents HTML injection.
- **Persistence:** helper functions wrap `localStorage` with `try/catch` and `JSON.parse/stringify`.
- **Accessibility:** form labels, `aria-pressed` on filters, `role="progressbar"`, `role="alert"` for errors, `:focus-visible` styles.
- **Theming:** CSS variables switched through a `data-theme` attribute and `prefers-color-scheme`.

## Project structure

```
focusboard-vanilla/
├── index.html
├── css/
│   └── styles.css
└── js/
    └── app.js
```


