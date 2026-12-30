---
name: sqlprep-design
description: Use when adding or changing any PrepUnlock page. LeetCode's design tokens, our own name and logo, Inter, shadcn/ui parts.
---

# PrepUnlock design

PrepUnlock is a practice site with a SQL course. It should look like one that people already know how to use: clear type, plain cards, quiet colour, and nothing that competes with the lesson or the query.

## The idea

The theme uses LeetCode's design tokens, because people who prepare for interviews already know how to read them: a dark grey page, lighter filled cards without lines, one orange, blue links, and the three colours for easy, medium and hard. The values were measured in a screenshot of leetcode.com and compared with its public token names (`dark-layer-1`, `brand-orange` and so on). Where a colour is too weak for small text, ours is a little darker or lighter. Only the tokens are the same. The layout, name, logo, words and pictures are ours, and none of LeetCode's code, artwork or brand goes on the site.

The logo is an open lock with a code prompt (`>`) on it, and only the shackle is orange. It is drawn in `components/logo.tsx` and `public/icon.svg`; change `favicon.ico`, `apple-icon.png` and `share.png` with them. The home page opens with two plain buttons in the centre, DSA first and SQL second. Only the DSA button is orange.

## Colours

They are at the top of `app/globals.css`. Use the names, never a fixed colour. The site opens in dark mode for everyone, and stays light only for people who switch it. So look at dark first.

| Name | Light | Dark | For |
|---|---|---|---|
| `background` | `#f7f8fa` | `#1a1a1a` | the page |
| `card` | `#ffffff` | `#282828` | cards, the header and the footer |
| `muted` | `#f2f3f4` | `#303030` | hover, and every second row of a table |
| `secondary`, `accent` | `#ececee` | `#3a3a3a` | quiet buttons, and where you are |
| `border` | `#e4e5e8` | `#3d3d3d` | lines inside a card |
| `foreground` | `#262626` | `#f5f5f5` | text |
| `muted-foreground` | `#595959` | `#b3b3b3` | second-level text |
| `primary` | `#ffa116` | `#ffa116` | the one main button on a page, with dark text |
| `link` | `#0067d6` | `#4ba3ff` | links inside text |
| `easy`, `medium`, `hard` | `#00796b`, `#8c5a00`, `#cf1f45` | `#00b8a3`, `#ffc01e`, `#ff6a85` | the level of a problem, as plain coloured text |
| `good`, `warn`, `bad` | green, amber, red | the same, lighter | right, a trap, wrong |
| `check` | `#2db55d` | `#2cbb5d` | progress bars and ticked boxes |
| `pick` | `#ffdfa8` | `#6b4a14` | a picked word or row, with the `highlight` class |

- A page has one orange button, and it says what happens: "Solve your first question", "Start day 1". Other buttons are grey, or plain. Check answer is green, because it can be on the page next to the orange one.
- A card is the `panel` class: filled, with a line only in light mode.
- Coloured boxes use the soft shade as background with the matching text shade.
- Text needs a contrast of 4.5 to 1 or more.
- Fill separates cards from the page, and lines separate rows inside a card. No shadows on cards, no gradients, no decorative pictures. The one exception is the quiet dot pattern (`components/ui/dot-pattern.tsx`, from Magic UI) behind the top of the home page.

## Type and space

- Inter for everything, JetBrains Mono for code only. Text is 16px, small text 14px, page titles 30 to 36px.
- Headings are weight 650 in sentence case.
- Pages are up to 72rem wide, and reading text up to about 70 characters.
- Corners are 12px on cards and 8px on controls. Tap targets are at least 40px high, and 44px where phones use them most.

## Parts

Use what is there before making something new.

- `components/ui/`: buttons, inputs, dialogs, sheets and so on from shadcn/ui. Add more from the same place.
- `components/layout.tsx`: `Container`, `PageHeader` and `Crumbs`. Every page starts with one of them.
- `components/lists.tsx` and `problem-table.tsx`: lists are rows in one card, never a grid of loose cards.
- `components/problem-tools.tsx`: the bar above a problem (previous, next, random, stopwatch, save, share) and its tabs: Description, Solution, Submissions, Notes.
- `components/daily.tsx` and `activity.tsx`: the question of the day, the streak, the year of activity and the badges.
- `components/company-picker.tsx`: the company filter, a dropdown you type into.
- `components/next-question.tsx`: the one call to action on both problem lists: a LeetCode question already chosen, and "Solve it now".
- `components/problem-browser.tsx`: company, All/Free/Premium, level, topic group and status. Keep it at five. The DSA list adds one box, to find a problem by name or number.
- `lib/nav.ts`: the four parts of the site (DSA, SQL, Learn, Interview) and their main pages. The menu, the tabs and the footer come from it. Add a new page to one of the parts, not to the menu.
- `components/section-tabs.tsx`: the main pages of a part, above their titles. `PageHeader` shows it by itself.
- `components/practice-lists.tsx`: the practice lists as cards, and the button that goes to the next thing in a list.
- `components/message.tsx`: every answer from Run and Check answer. The title says what happened, and the text says what to do next.
- `components/marks.tsx`: a green check for done, an amber half circle for tried, a red cross for wrong, an empty ring for not done.
- `components/search.tsx`: search across lessons, problems and pages, from the header or Ctrl K. New pages go in `app/search.json/route.ts`.
- `CourseSteps` in `components/course.tsx`: the five stages as a path, with the next one picked out.
- `components/editor.tsx`: an ordinary SQL editor with line numbers, Reset and Copy.
- Icons are from Lucide, and only where they help someone find or understand something.

## Motion

Motion shows what just changed: `highlight` draws over a picked word, `pop` bounces a tick or star that was just tapped, `grow` fills a bar by the problem just solved. Nothing loops, and all of it is off for people who ask for less motion.

## Words

Say what the thing is: "Problems", "Learn", "Check answer". When an answer is wrong, name the mistake and the fix. No numbers of users, quotes or claims that are not real.
