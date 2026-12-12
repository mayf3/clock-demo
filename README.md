# Real-Time Clock Demo

Open [index.html](index.html) in a browser with JavaScript enabled. The clock
shows local time in 24-hour format, followed by the local date and the English
weekday. For example, at midnight on New Year's Day 2025 it reads
`00:00:00` and `2025-01-01 Wednesday`.

- **Classic view** keeps the original blue and purple clock at `index.html`.
- **Dark view** opens directly at [realtime-clock/index.html](realtime-clock/index.html).

Use the link below the clock to switch views, or press Tab and Enter. Both
work offline. Keep the directory structure intact when copying the site.
If the display stays on “Loading...”, check that JavaScript is enabled and
that `script.js` is still beside the top-level HTML file.

## How it works

[script.js](script.js) reads the browser clock for both views, schedules the
next update at the next second and refreshes when the page becomes visible.
The system sets the time and time zone. Background tabs can delay updates.
There is no network time sync, external font, framework or build step.

[style.css](style.css) contains the shared and classic styles.
[styles.css](styles.css) imports it and applies the dark theme. Both pages
use relative links and can be served together under a static site subdirectory.
These paths describe this checkout. No hosted address or redirect is assumed.

## Check a change

Open each page locally and check that seconds advance and that the switch
works in both directions. For the [browser tests](tests/clock.test.cjs),
use Node.js 22 or newer, Google Chrome and Playwright with clock support
(1.45 or newer). From a clean checkout, run the following commands at the root.

```sh
npm install --no-save --package-lock=false playwright
node --test tests/clock.test.cjs
```

Expect zero failures. The tests use synthetic dates, two viewport widths
and four time zone and language combinations. They check midnight, leap day,
the new year, daylight saving time, keyboard navigation and offline loading.
Playwright is only used for testing.

## Feedback and license

Use this repository's Issues for reproducible bugs and pull requests for
changes. Include the browser version and a synthetic example. Keep sensitive
information out of public reports. No private reporting channel is documented.

This repository specifies no license.
