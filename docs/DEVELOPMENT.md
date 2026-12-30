# Developing ChaiPrep

The name of the site is `SITE_NAME` in `lib/site.ts`. It is also written in `README.md`, `docs/`, `design/SKILL.md` and `public/share.png`. The repository and the web address are called `chaiprep`; the workflow passes both to the build. The browser keys that hold progress still start with `sqlprep:`, so nobody loses theirs.

How to find your way around the code, put the site online, turn on login and write lessons. For how the parts fit together, see [ARCHITECTURE.md](ARCHITECTURE.md).

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

## Where things are

- `app/`: one folder for each address, plus `layout.tsx`, `globals.css`, `sitemap.ts` and `robots.ts`
- `components/`: what the pages are made of. Files with `'use client'` at the top also run in the browser
- `content/`: everything you may want to write or change: lessons, questions, spoken questions, datasets, links to other sites
- `lib/engine.ts` and `public/sql/worker.js`: run SQL with SQLite (sql.js) in a worker, and check answers
- `lib/progress.ts`, `lib/mock.ts`: progress and mock rounds, saved in the browser
- `lib/account.ts`: login, and saving progress to Supabase
- `lib/site.ts`: the address of every page. `lib/seo.ts`: title, description and share preview
- `components/ui/`: standard parts from [shadcn/ui](https://ui.shadcn.com): buttons, cards, dialogs and so on. Colours and fonts are set at the top of `app/globals.css` (Tailwind CSS)
- `lib/codemirror.ts`: the SQL editor
- `design/SKILL.md`: the design guide the look follows
- `scripts/build_data.py`: made the CSV files in `public/data` from the source data

Two things are in visitors' browsers and links already, so keep them: the storage names that start with `sqlprep:`, and the ids of lessons and questions. `lib/old-links.ts` sends links from the first version, such as `/#lesson-joins`, to the new pages.

## Put it online

**Vercel:** [import the repository](https://vercel.com/new) and press Deploy. No settings are needed. When you add your own domain, set `NEXT_PUBLIC_SITE_URL` to it.

**GitHub Pages:** Settings, Pages, Source: "GitHub Actions". Each push to `main` then runs `.github/workflows/deploy.yml`.

## Turn on login (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. SQL Editor: paste all of `supabase/progress.sql` and run it.
3. Authentication, URL Configuration: set the Site URL to your site's address, and add that address followed by `/progress/` under Redirect URLs. Add `http://localhost:3000/progress/` too, to test on your computer.
4. Authentication, Sign In / Providers: switch on GitHub or Google, and follow Supabase's guide for [GitHub](https://supabase.com/docs/guides/auth/social-login/auth-github) or [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) for the client ID and secret. List the ones you switched on in `NEXT_PUBLIC_LOGIN_METHODS`: in `.env.local`, on Vercel, or in `.github/workflows/deploy.yml` for GitHub Pages.
5. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key. Online, add the same names on Vercel (Settings, Environment Variables) or on GitHub (Settings, Secrets and variables, Actions, Variables), then deploy again. Never use the secret key here.

Email links also work: add `email` to `NEXT_PUBLIC_LOGIN_METHODS`. Supabase's built-in email only delivers to your own team, so connect an email service (custom SMTP) first.

`npm test` checks that progress is not lost while it is being saved to the account. It also runs every answer, common mistake and broken query on the real data, so run it after changing `content/questions.ts` or `content/fixes.ts`.

## Search engines

Each page has its own title, description, canonical address and share preview, all through `pageMeta()` in `lib/seo.ts`. The sitemap is at `/sitemap.xml`, and `/llms.txt` is a map of the site for AI assistants. Both are made from `content/` when the site is built. Search engines read `robots.txt` only at the root of a domain, so it starts to work once the site has its own. The stage tests and the progress page are marked `noindex`. The share picture is `public/share.png`.

## Question of the day and streaks

`lib/daily.ts` picks the question from the date, so everyone gets the same one without a server. Streaks, checked answers and notes are parts of the saved progress in `lib/progress.ts`: they stay in the browser, and go to the account once login is on.

## Making a practice list

Lists are in `content/practice-lists.ts`. Each one gets its own page, a card, a place in the search, the sitemap and `llms.txt`, and links from the lessons and questions in it. Give it an icon in `components/practice-lists.tsx`. `npm test` checks that every item exists and that printed results are true.

## The DSA list

`/dsa/` lists every LeetCode problem that is not SQL by name, with links only. `content/dsa.json` is made by `scripts/build_dsa.py`, which says how to refresh it. `content/dsa-free.json` holds the free question that opens instead of a Premium one: `["lint", number, title, 1]` for the same question on LintCode, 0 at the end for a similar one, or `["lc", slug, title, 0]` for a similar free one on LeetCode. The starter questions are in `content/dsa-start.ts`. The page holds the first 40 rows and fetches `/dsa.json` for the others, because the whole list is long.

## Writing a lesson

Lessons are in `content/course`, one file per stage. A lesson starts with `# id | Title | minutes | practice question ids | goal`. After that:

- A plain line is a paragraph, `## ` a heading, `- ` a list and `| a | b |` a table.
- ` ```run company ` is a live SQLite example on the `company`, `retail` or `web` tables. `lab` gives it a writable copy that resets.
- ` ```my `, ` ```pg ` and ` ```ms ` right after an example hold its MySQL, PostgreSQL and SQL Server versions. Leave them out when the SQL is the same. `LIMIT` and `AVG` are changed for SQL Server when the page is built.
- ` ```fail lab ` is an example that fails on purpose, and ` ```code ` one that does not run.
- ` ```try company ` is an exercise: a `task:` line, a `hint:` line, then the answer.
- `!trap`, `!db` and `!say` are notes. `? ` starts a quick check, with `- ` for wrong answers, `* ` for the right one and `= ` for the reason. `+ ` adds a line to "Remember".
