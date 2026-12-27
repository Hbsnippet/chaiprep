---
name: dot-matrix-design
description: Use when designing or restyling a page in the bold flat-colour, dithered-dot style (pink, vermilion, ink and cream, light tight serif titles), such as the Sqlprep site.
---

# Dot matrix design

A style of flat, full-width colour fields, one light serif set very tight, and pictures built only from round dots. Studied from five screenshots of a product landing page. Borrow the system, never that brand's name, logo, animal or sentences: every page gets its own picture and its own words.

## The idea in one line

Print-shop halftone meets software: loud flat colour behind, quiet and exact type in front, and one dotted picture that tells the page's story.

## Colour

| Name | Hex | Use |
|---|---|---|
| Pink | `#ffb3e7` | Hero ground, one card in three, backdrop behind the app window |
| Vermilion | `#ff4b20` | Dot fields, one full-width band, the main action inside the app |
| Ink | `#1a181d` | Text, nav bar, main buttons, dark bands, code |
| Cream | `#fff6f1` | Default page ground, light cards, text on ink |
| Pale pink | `#ffdef3` | A softer band for questions and lists |
| Lime | `#edfe5a` | One small spark only: the dot that matters, a link on ink |
| Soft lime | `#f4ffa3` | The selected or correct row |
| Gold | `#ffdc4a` | Inside large pictures only |
| Brick | `#cc3a18` | Dots on vermilion, and small red text on cream |

- Flat fills only. No gradients: a change of tone is made by dots growing, shrinking or mixing.
- Bands run edge to edge and change colour at a hard line. Order them so that neighbours differ, for example pink, ink, cream, vermilion, pale pink, ink.
- In a row of three cards, use three different grounds.
- Lime covers under 1% of a screen. If two things are lime, one is wrong.
- Muted text is the ink or cream at 60 to 75% strength, not a separate grey. Vermilion is too light for small text on cream: use brick.
- The palette is the same in light and dark mode.

## Type

- **Titles:** a light, high-contrast serif with flared ends. Newsreader, weight 340, optical size 72. Letter spacing `-0.05em`, line height 1.02, two lines at most, no full stop. Sizes: hero `clamp(44px, 7.4vw, 104px)`, band `clamp(36px, 5vw, 68px)`, card 28 to 32px at `-0.035em`.
- **Everything else:** a plain grotesque set slightly tight. Instrument Sans, 400 for text and 500 for labels, letter spacing `-0.02em`. Lead text 19 to 21px at line height 1.45, body 16px, small text never under 13px.
- **Code:** a normal monospace such as Geist Mono.
- Sentence case everywhere. No capitals for labels, no bold titles, no coloured word inside a title.

## Dot pictures

1. Work on a square grid. One dot per cell, dot diameter about 82% of the cell. Every dot in a picture is the same size.
2. Draw a big, simple silhouette first. It must be recognisable at a glance, 60 to 100 cells wide for a hero, 9 to 12 for an icon.
3. Use two or three colours: ink for the mass, one lighter colour for the lit edge, and lime or gold for the single point of interest.
4. Shade with ordered dithering. Between two colours, mix dots in a checkerboard band 2 to 4 cells deep. Never blend.
5. Light comes from the top left. The lit edge follows the top contour.
6. **Dot field:** behind a hero picture, fill the band with vermilion dots on pink. They start as pinpoints at the top, reach full size about a third of the way down, and end in two rows of brick.
7. Picture and field share one grid, so the picture replaces field dots and never floats over them.
8. Beside the picture, one ink label with two short lines names the point of interest. It carries a real fact from the product.
9. Dots can also carry data. One dot per item, filled when done, tiny when not. Use this in place of a progress bar.

Draw dots as zero-length strokes with round caps (`M x y h0`), one path per colour, so a picture of thousands of dots is a handful of elements.

## Layout

- Content up to 1240px, side gutter 20px on phones. Bands get 72 to 128px of padding above and below.
- Two title layouts, alternated: centred title with one line under it, or title at left with a short paragraph at right.
- Radius: 6px for buttons, 10 to 12px for cards and windows. No shadows, except one very soft one under the app window.
- Nav is a floating ink bar, centred, with the page's main action in pink at its end.
- The product is shown as a real window on a pink field, with dots rising in from the lower corners.
- End on an ink footer with the name set huge in vermilion dots.

## Controls

- Main button: ink with cream text, 6px radius, small arrow at the end. On ink grounds it turns vermilion with ink text. Second button: 1px ink outline.
- Tabs: a tinted tray with the active tab as an ink block.
- Lists: thin ink lines at 15% between rows. The active row is soft lime with a 6px radius.
- Questions that open: separate cream cards. The open one turns ink.
- Focus ring: 3px, ink on light grounds, lime on ink.

## Code areas

Keep the editor ordinary. People should recognise it at once: ink ground, file name and database in a top strip, line numbers, usual syntax colours, no wrapping, Tab indents. No dots, no serif, no jokes inside it.

## Words

Titles are short, specific and a little dry. They state something that happened ("Your join ate a department") and not a promise ("Master SQL faster"). The line under a title explains it in plain words. Never invent customers, numbers or reviews.

## Before you finish

- Can you tell what the picture is from across the room?
- Do any two neighbouring bands share a colour?
- Is there exactly one lime thing per screen?
- Is there a gradient, a shadow stack or a grey? Remove it.
- At 360px wide: does the title fit in three lines, does the picture still read, and does nothing scroll sideways except code and tables?
