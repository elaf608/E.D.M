# The Final Detail — *Where every detail matters*

An event-styling website for **1501341 Web Programming** (University of Sharjah, Fall 2026–2027).
Built only with front-end technologies: **HTML5, CSS3 and vanilla JavaScript**. There are no frameworks and no build step.

## Pages
| Page | File | Interactive features |
|---|---|---|
| Home | `index.html` | Velvet-curtain intro animation, full-screen **background video** (three-photo panels on desktop, a portrait version on phones) with the name auto-fitted inside the oval frame, typing tagline, draggable occasion slider, 4-question **style quiz** (auto-advance, progress bar, result card), **booking calendar** (check a date, book it in one step, "My bookings" list with cancel), phone-style **video reel** with sound, play/mute, progress and double-tap hearts |
| Services | `services.html` | **3D flip cards** (tap to see what's included and prices), live **search**, sort by price, "how it works" steps |
| Décor Options | `decor-options.html` | Selectable photo cards with animated ticks, sticky selection tray, **"Design your table" game** (SVG table with tablecloth/flower colours, flickering candles, details, a live **style score** out of 100 and a "Surprise me" button) |
| Gallery | `gallery.html` | Filter chips with counts, masonry photo grid, **favourites ❤️** (saved), full-screen **viewer** with arrows, keyboard, swipe, thumbnails and an auto **slideshow** |
| Build Your Event | `build-event.html` | **Booking calendar** to pick the date (booked days blocked; submitting books the date, shown as "Booked by you 🎀" on both calendars; edit or cancel the booking), event-type tiles, guest slider, colour swatches, extras, **live animated estimate** with breakdown bars, 6-step progress tracker, validation (including booked dates), discount code, **invitation-style plan card** with countdown, petals and Print/Save PDF |
| About & Contact | `contact.html` | Fanning photo stack, FAQ accordion, validated contact form with character counter and a sealed-envelope thank-you |

### On every page
- **Hidden bow hunt 🎀**: a bow is hidden on each page. Find all 6 to unlock the code **DETAIL10** (10% off the estimate).
- **Candlelight (dark) mode** and a **music toggle** (an original music-box waltz).
- Sticky header that hides on scroll, scroll progress bar, mobile menu, scroll-reveal animations, sparkles on buttons, toasts, petal confetti, back-to-top button.
- Choices carry between pages: Home/Quiz/Décor/Gallery → Build Your Event, via URL parameters.

## Multimedia
- `media/hero-reel.mp4` and `media/hero-reel-mobile.mp4` are the Home background videos, made from our event photos.
- `media/candlelit-dinner-reel.mp4` is the phone reel with soundtrack.
- `media/music-box-waltz.ogg/.mp3` is original background music.
- `images/` holds the event photos, plus SVG ornaments (oval frame, divider, bow).

## Techniques shown
**HTML:** semantic sections, forms (radio/checkbox/range/date/number/textarea), `<video>`, `<audio>`, `<details>`, SVG, ARIA labels.
**CSS:** custom properties and theming, Flexbox, Grid, multi-column masonry, `:has()`, transitions, `@keyframes`, 3D transforms (flip cards, curtain), `position: sticky`, `backdrop-filter`, `clip-path`, media queries (3 breakpoints), `prefers-reduced-motion`, print styles.
**JavaScript:** DOM building from data (`data.js`), events (click, input, keyboard, pointer/drag, swipe, dblclick), form validation with regular expressions, `localStorage`/`sessionStorage`, `URLSearchParams`, `IntersectionObserver`, `requestAnimationFrame`, Canvas (petals), media APIs (video/audio control), timers.

## Run locally
Open `index.html`, or run `python -m http.server 8000` and visit http://localhost:8000.

## Deploy to GitHub Pages
Upload everything, keeping the folders. Then go to **Settings → Pages**, choose `main` / root, and the site goes live at `https://<username>.github.io/<repo>/`.

## Notes
- To add more photos: put them in `images/` and add a line to `PHOTOS` in `js/data.js`.
- Our booked dates are listed in `js/data.js` (`BOOKED_DATES`). Bookings made on the site are saved in the browser (`localStorage`), using the shared calendar in `js/calendar.js`.
