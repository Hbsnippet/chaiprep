---
name: sqlprep-design
description: Use when adding or changing any Sqlprep page. Blue and white practice-site look with a quiet dark mode and one blue dotted picture.
---

# Sqlprep design

Sqlprep is a practice tool, so it should look like one: problems first, plain type, thin borders, and colour only where it means something. Reference sites are LeetCode, Codejeet and DataLemur. Follow their layout habits, never their names, logos or artwork.

## Rules

- **Problems come first.** The home page says what the site is, then shows the problem table. No slogans before that.
- **One accent, blue.** It marks the main action, links and the current page. One filled button per group.
- **Other colours carry meaning.** Green is easy or correct, amber is medium or a trap, red is hard or wrong. Never use them as decoration.
- **Surfaces, not colour bands.** Use `--bg`, `--panel` and `--raise` with a 1px `--line` border. No shadows or gradients.
- **Both themes always.** Use the variables at the top of `style.css`, never a fixed colour. Text needs a contrast of 4.5 to 1 or more.
- **Dots are for one picture per page.** Use the crocodile, the hourglass, small plan icons or the progress grid, in the four blues `--d1` to `--d4`.

## Type and size

- Instrument Sans for everything, 400 for text and 600 for headings. Geist Mono for code only.
- Text 16px, secondary 14px, page title 28 to 36px, home title 36 to 56px.
- Corners 8px on boxes and 6px on controls. Tap targets at least 44px. Content up to 1160px wide.

## Code editor

Keep it ordinary: file name bar, line numbers, SQL colours, Reset and Copy. It follows the light or dark theme.

## Words

Say what the thing is: "Problems", "Lessons", "Check answer". When an answer is wrong, name the mistake and the fix.
