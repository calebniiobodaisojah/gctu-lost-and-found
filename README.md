# GCTU Campus Lost & Found Portal

A responsive, accessible client-side web application built for **CIIS 371: Internet Technologies and Web Design** at **Ghana Communication Technology University (GCTU)**. It helps students and staff across the Tesano and Abeka campuses report, search, and recover misplaced belongings.

## Live Demo
- **Website:** https://calebniiobodaisojah.github.io/gctu-lost-and-found/

## Key Features
- **Semantic & Accessible HTML5:** Structured with `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, and `<footer>`, paired with accessible form labels and ARIA live regions (100/100 Lighthouse Accessibility score).
- **Responsive Mobile-First CSS3:** Built using Flexbox, CSS Grid, custom variables, and `@media` breakpoints so the layout adapts smoothly from desktop monitors to smartphones.
- **Client-Side Form Validation & Security:** Validates required fields, 10-digit Ghanaian phone numbers, and email formats using regular expressions, and sanitizes all dynamic HTML output to prevent XSS attacks.
- **Live Search, Filtering & Persistence:** Supports real-time keyword search, status/category filtering, item claim resolution modals, and browser `localStorage` persistence.

## Project Structure
- `index.html` — Semantic markup, reporting form, and verification modal.
- `style.css` — GCTU navy-and-gold theme, responsive grid layout, and high-contrast badges.
- `app.js` — DOM rendering, regex validation, XSS escaping, and `localStorage` data management.
