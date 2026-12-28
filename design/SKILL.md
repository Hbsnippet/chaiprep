---
name: sqlprep-design
description: Use when adding or changing any Sqlprep page. Notion's light and dark colours, Inter, shadcn/ui parts.
---

# Sqlprep design

Sqlprep is a learning site. It should look like one that people already know how to use: clear type, plain cards, quiet colour, and nothing that competes with the lesson or the query.

## The idea

The theme is Notion's: warm greys, thin borders, flat surfaces, and small amounts of soft colour that always mean something. The values come from Notion's own published package, `@notionhq/custom-blocks` (`nds.css`). Only the theme is theirs. The name, logo, words and pictures are ours, and nothing of Notion's brand goes on the site.

The logo is three rows of a table with the middle one picked in yellow. The home page opens with a real query where the changed word, and the row it brings back, are highlighted the same way.

## Colours

They are at the top of `app/globals.css`. Use the names, never a fixed colour. Most people use dark mode, so look at it first.

| Name | Light | Dark | For |
|---|---|---|---|
| `background` | `#ffffff` | `#191919` | the page |
| `muted`, `card` | `#f9f8f7`, `#ffffff` | `#202020` | page headers and tinted sections, cards |
| `accent`, `secondary` | `#f0efed` | `#2c2c2b` | where you are, hover, quiet buttons |
| `border` | `#e6e5e3` | `#383836` | all lines |
| `foreground` | `#2c2c2b` | `#e6e5e3` | text |
| `muted-foreground` | `#5f5e59` | `#ada9a3` | second-level text |
| `primary` | `#2c2c2b` | `#e6e5e3` | the main button |
| `check` | `#2783de` | `#5e9fe8` | progress bars, ticked boxes and focus, nothing larger |
| `pick` | `#fae8c1` | `#655121` | a picked word or row, with the `highlight` class |
| `good`, `warn`, `bad` | green, orange, red | the same, lighter | right, a trap, wrong. Also easy, medium and hard |

- Coloured boxes use the soft shade as background with the matching text shade, as Notion's callouts and tags do.
- `code` inside a sentence is red on grey. On a coloured box it takes the text colour.
- Links are text colour with a thin underline.
- On a tinted section, a panel uses `background`, so that it stands out in dark mode too.
- One filled button in a group. The others are outlined or plain.
- Text needs a contrast of 4.5 to 1 or more.
- Borders separate things. No shadows on cards, no gradients, no decorative pictures. The one exception is the quiet dot pattern (`components/ui/dot-pattern.tsx`, from Magic UI) behind the top of the home page.

## Type and space

- Inter for everything, JetBrains Mono for code only. Text is 16px, small text 14px, page titles 30 to 36px.
- Headings are weight 650 in sentence case.
- Pages are up to 72rem wide, and reading text up to about 70 characters.
- Corners are 12px on cards and 8px on controls. Tap targets are at least 40px high, and 44px where phones use them most.

## Parts

Use what is there before making something new.

- `components/ui/`: buttons, inputs, dialogs, sheets, badges and so on from shadcn/ui. Add more from the same place.
- `components/layout.tsx`: `Container`, `PageHeader` and `Crumbs`. Every page starts with one of them.
- `components/lists.tsx` and `problem-table.tsx`: lists are rows in one bordered card, never a grid of loose cards.
- `components/message.tsx`: every answer from Run and Check answer. The title says what happened, and the text says what to do next.
- `components/marks.tsx`: a green check for done, an amber half circle for tried, a red cross for wrong, an empty ring for not done.
- `components/search.tsx`: search across lessons, problems and pages, from the header or Ctrl K. New pages go in `app/search.json/route.ts`.
- `CourseSteps` in `components/course.tsx`: the five stages as a path, with the next one picked out.
- `components/editor.tsx`: an ordinary SQL editor with line numbers, Reset and Copy.
- Icons are from Lucide, and only where they help someone find or understand something.

## Motion

Motion shows what just changed: `highlight` draws over a picked word, `pop` bounces a tick or star that was just tapped, `grow` fills a bar by the problem just solved. The home page query switches to LEFT JOIN once by itself. Nothing loops, and all of it is off for people who ask for less motion.

## Words

Say what the thing is: "Problems", "Learn", "Check answer". When an answer is wrong, name the mistake and the fix. No numbers of users, quotes or claims that are not real.
