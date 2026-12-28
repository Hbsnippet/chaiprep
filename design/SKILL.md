---
name: sqlprep-design
description: Use when adding or changing any Sqlprep page. One royal blue, white pages, shadcn/ui parts, a yellow highlight for the picked row, light and dark.
---

# Sqlprep design

Sqlprep is a learning site. It should look like one that people already know how to use: clear type, plain cards, one blue, and nothing that competes with the lesson or the query.

## The idea

SQL is about picking rows from a table. The logo is three rows with the middle one picked in yellow, and the home page opens with a real query whose changed word is marked the same way. Yellow means "this one" and is used for nothing else.

## Colours

They are at the top of `app/globals.css`. Use the names, never a fixed colour, and check both themes.

| Name | Light | Dark | For |
|---|---|---|---|
| `background` | `#ffffff` | `#0f141d` | the page |
| `muted` | `#f4f7fc` | `#131a25` | page headers, footer, table heads |
| `foreground` | `#131b2e` | `#e8edf7` | text |
| `primary` | `#1f5ae0` | `#8ab1ff` | main button, links, progress |
| `accent` | `#e8f0ff` | `#1c2c4f` | where you are, hover |
| `hero` | `#1c52d1` | `#16357f` | the top of the home page only |
| `pick` | `#ffe58a` | `#5a4a12` | the picked word |
| `good`, `warn`, `bad` | green, amber, red | lighter versions | right, a trap, wrong. Also easy, medium and hard |

- One filled blue button in a group. The others are outlined or plain.
- Text needs a contrast of 4.5 to 1 or more.
- Borders separate things. No shadows on cards, no gradients, no decorative pictures.

## Type and space

- Onest for everything, JetBrains Mono for code only. Text is 16px, small text 14px, page titles 30 to 36px.
- Headings are semibold in sentence case.
- Pages are up to 72rem wide, and reading text up to about 70 characters.
- Corners are 14px on cards and 8px on controls. Tap targets are at least 40px high, and 44px where phones use them most.

## Parts

Use what is there before making something new.

- `components/ui/`: buttons, inputs, dialogs, sheets, badges and so on from shadcn/ui. Add more from the same place.
- `components/layout.tsx`: `Container`, `PageHeader` and `Crumbs`. Every page starts with one of them.
- `components/lists.tsx` and `problem-table.tsx`: lists are rows in one bordered card, never a grid of loose cards.
- `components/message.tsx`: every answer from Run and Check answer. The title says what happened, and the text says what to do next.
- `components/marks.tsx`: a green check for done, an amber half circle for tried, a red cross for wrong, an empty ring for not done.
- `components/editor.tsx`: an ordinary SQL editor with line numbers, Reset and Copy.
- Icons are from Lucide, and only where they help someone find or understand something.

## Motion

Only what answers a tap, such as a menu opening. It is off for people who ask for less motion.

## Words

Say what the thing is: "Problems", "Learn", "Check answer". When an answer is wrong, name the mistake and the fix. No numbers of users, quotes or claims that are not real.
