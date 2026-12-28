---
name: sqlprep-design
description: Use when adding or changing any Sqlprep page. Mostly black and white practice-site look, true black dark mode, one slate blue and one dotted picture.
---

# Sqlprep design

Sqlprep is a practice tool, so it should look like one: problems first, plain type, thin borders, and colour only where it means something. Reference sites are Linear for feel and type, and LeetCode, Codejeet and DataLemur for layout. Follow their layout habits, never their names, logos or artwork.

## Rules

- **Learn, then solve.** The home page says what the site is, then shows the five course stages, then the problem table.
- **Mostly monochrome.** The main button is black in light mode and white in dark mode. One filled button per group.
- **One accent, slate blue.** `#45628c` in light, `#a3b8d9` in dark. It is for links, ticks, SQL keywords and dots.
- **The problem grid is soft green.** `--g2` for done, `--g1` for not done yet. The small bar chart icon is green too. Topic dots on the progress page stay slate blue and grey.
- **The logo is always orange.** `#ff4b20` with a dark crocodile, the same in both modes.
- **Dark mode is true black.** The page is `#000`, never grey or tinted. Only raised surfaces are lighter.
- **Other colours carry meaning.** Easy is LeetCode's green, `#00b8a3`, with a deeper `#00806f` on white so it can be read. Medium is muted amber, hard is soft red, a saved star is soft gold. They colour words, icons and the light tint behind a level label, nothing larger.
- **What people work on comes forward.** The problem table, course stages, exercises and the solving window sit on `--card` with a `--rim` border. In light mode the section behind is `--sheet` and the card has the soft `--lift` shadow. In dark mode the card is a lighter black. Table rows alternate with `--zebra`. Everything else stays flat on `--bg`, with no gradients.
- **Say what an icon means.** The tick means done and the star means saved for later. The table has headings for both, and a short legend shows them on phones.
- **Both themes always.** Use the variables at the top of `app/globals.css`, never a fixed colour. Text needs a contrast of 4.5 to 1 or more.
- **Dots are for one picture per page.** Use the crocodile, the hourglass, small plan icons or the progress grid, in the four blues `--d1` to `--d4`.
- **Dot pictures may move, slowly.** The hourglass runs sand and turns over, and in a mock round it runs out with the real time. The crocodile bites now and then, and walks in to eat a table when an answer is right (never during a mock round). Dots stay on their grid, and it stands still for people who ask for less motion.

## Type and size

- Inter for everything, 400 for text and 640 for headings. Geist Mono for code only.
- Tighten letters as they grow: -0.011em for text, -0.03em for page titles, -0.042em for the home title.
- Space in steps of 8px. Sections get 80px above and below on desktop and 56px on phones.
- Text 16px, secondary 14px, page title 28 to 36px, home title 36 to 56px.
- Corners 8px on boxes and 6px on controls. Tap targets at least 44px. Content up to 1160px wide.

## Code editor

Keep it ordinary: file name bar, line numbers, SQL colours, Reset and Copy. It follows the light or dark theme.

## Lessons

Five numbered stages, each a card with its own progress dots, all open to everyone. A lesson has short text, live examples, one tab for each spelling of the SQL, a "Your turn" exercise, quick checks and a "Remember" list. Nothing is locked: a test lets people skip a stage.

## Messages

Every answer from Run and Check answer is a card with a strip of dots on the left and a sign made of dots: blue for an empty editor, red for an error or a wrong answer, amber for a trap, no rows, a slow query or ending the round, green for correct. Each colour has three quiet steps (`--e`, `--w`, `--o`, and `--d` for blue), as soft as the slate blue. The dots arrive scattered and settle. The title says what happened, and the text says what to do next. If the bad word is there only once, show its line.

## Progress marks

Done is a plain green check with no circle. Tried is a small amber half circle, wrong a red cross, skipped a grey dash. Not done stays empty in the problem table and is a tiny grey dot in other lists. Only problems that people tick by hand show an empty ring.

## Footer

The name and one line on the left, three short link lists, then the name set large in blue dots that thin out towards the bottom, and the credits in small text.

## Words

Say what the thing is: "Problems", "Lessons", "Check answer". When an answer is wrong, name the mistake and the fix.
