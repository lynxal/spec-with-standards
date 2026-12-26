# Accessibility

Target: WCAG 2.2 level AA for every user-facing page.

## Structure

- Use native HTML elements for their purpose: `<button>` for actions, `<a href>` for navigation,
  `<label>` for inputs, and `<table>` for tabular data. A `div` with a click handler is not a
  button.
- Use ARIA only when no native element fits, and follow the WAI-ARIA Authoring Practices pattern
  for that widget. No ARIA is better than wrong ARIA.
- One `<h1>` per page, headings in order, and landmarks (`<header>`, `<nav>`, `<main>`,
  `<footer>`).
- Every page has a unique, descriptive `<title>`. Client-side route changes update it and move
  focus to the new content (or announce it).
- Set the page language (`<html lang="...">`).

## Interaction

- Everything works with the keyboard alone, in a logical order, with a visible focus indicator.
  Don't remove `outline` without a replacement.
- Dialogs trap focus while open, close on Escape, and return focus to the element that opened
  them. Prefer the native `<dialog>` element.
- Pointer targets are at least 24×24 CSS pixels (WCAG 2.2, 2.5.8).
- Don't rely on hover alone, on drag-only gestures, or on time limits the user can't extend.

## Content

- Text contrast is at least 4.5:1 (3:1 for large text and UI component boundaries).
- Never convey information by colour alone.
- Images have meaningful `alt` text, or `alt=""` when decorative.
- Form fields have visible labels. Errors are described in text, linked to the field
  (`aria-describedby`), and announced.
- Respect `prefers-reduced-motion`. Avoid content that flashes more than three times a second.
- Layouts work at 200% zoom and at a 320 CSS pixel width without horizontal scrolling.

## Checking

- Lint with the framework's accessibility rules (eslint-plugin-vuejs-accessibility, Svelte's
  compiler a11y warnings). Treat warnings as errors in CI.
- Run axe checks in E2E tests (`@axe-core/playwright`) on key pages. *(profile choice)*
- Automated tools find only part of the problems. Test new UI with the keyboard and a screen
  reader before release.

Sources: https://www.w3.org/TR/WCAG22/, https://www.w3.org/WAI/WCAG22/quickref/,
https://www.w3.org/WAI/ARIA/apg/, https://developer.mozilla.org/en-US/docs/Web/Accessibility,
https://playwright.dev/docs/accessibility-testing
