---
name: sqlprep-design
description: Use when adding or changing any Sqlprep page. Mostly black and white practice-site look, true black dark mode, one slate blue and one dotted picture.
---

# Sqlprep design

Sqlprep is a practice tool, so it should look like one: problems first, plain type, thin borders, and colour only where it means something. Reference sites are Linear for feel and type, and LeetCode, Codejeet and DataLemur for layout. Follow their layout habits, never their names, logos or artwork.

## Rules

- **Problems come first.** The home page says what the site is, then shows the problem table. No slogans before that.
- **Mostly monochrome.** The main button is black in light mode and white in dark mode. One filled button per group.
- **One accent, slate blue.** `#45628c` in light, `#a3b8d9` in dark. It is for links, ticks, SQL keywords and dots.
- **The problem grid is soft green.** `--g2` for done, `--g1` for not done yet. The small bar chart icon is green too. Topic dots on the progress page stay slate blue and grey.
- **The logo is always orange.** `#ff4b20` with a dark crocodile, the same in both modes.
- **Dark mode is true black.** The page and tables are `#000`, never grey or tinted.
- **Other colours carry meaning.** Easy is LeetCode's green, `#00b8a3`, with a deeper `#00806f` on white so it can be read. Medium is muted amber, hard is soft red, a saved star is soft gold. They colour words and icons, never backgrounds.
- **Surfaces, not colour bands.** Use `--bg`, `--panel` and `--raise` with a 1px `--line` border. No shadows or gradients.
- **Both themes always.** Use the variables at the top of `style.css`, never a fixed colour. Text needs a contrast of 4.5 to 1 or more.
- **Dots are for one picture per page.** Use the crocodile, the hourglass, small plan icons or the progress grid, in the four blues `--d1` to `--d4`.

## Type and size

- Inter for everything, 400 for text and 640 for headings. Geist Mono for code only.
- Tighten letters as they grow: -0.011em for text, -0.03em for page titles, -0.042em for the home title.
- Space in steps of 8px. Sections get 80px above and below on desktop and 56px on phones.
- Text 16px, secondary 14px, page title 28 to 36px, home title 36 to 56px.
- Corners 8px on boxes and 6px on controls. Tap targets at least 44px. Content up to 1160px wide.

## Code editor

Keep it ordinary: file name bar, line numbers, SQL colours, Reset and Copy. It follows the light or dark theme.

## Words

Say what the thing is: "Problems", "Lessons", "Check answer". When an answer is wrong, name the mistake and the fix.
