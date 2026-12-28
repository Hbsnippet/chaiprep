# Sqlprep

Interview practice for data analysts and business analysts: a SQL course from zero to advanced (51 lessons in five stages, for SQLite, MySQL, PostgreSQL and SQL Server), business analysis lessons, questions on real data, spoken questions and mock rounds. Everything runs in the browser. It works for guests, and login is optional.

## Put it online with GitHub Pages

1. Make this repository public: Settings, General, Danger Zone, Change visibility.
2. Settings, Pages. Under "Build and deployment" choose "Deploy from a branch", branch `main`, folder `/ (root)`, then Save.
3. After a minute or two the site is at `https://<your GitHub name>.github.io/<repository name>/`.

## Turn on login (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. SQL Editor: paste all of `setup/supabase.sql` and run it.
3. Authentication, URL Configuration: set the Site URL to your site address from above, with the `/` at the end, and add the same address under Redirect URLs.
4. Authentication, Sign In / Providers: switch on Google, and follow [Supabase's Google guide](https://supabase.com/docs/guides/auth/social-login/auth-google) for the client ID and secret.
5. Put the project URL and the **publishable** key in `config.js`. Never put the secret key there.

Email links also work: add `'email'` to `methods` in `config.js`. Supabase's built-in email only delivers to your own team, so connect an email service (custom SMTP) first.

## Files

- `course/`: the lessons as plain text files, one per stage. After a change, run `node tools/build_course.js`, which writes `lessons.js`
- `sqltypes.js`: the page that compares the types of SQL
- `questions.js`, `interview.js`, `datasets.js`: the rest of the content
- `problems.js`: links to problems on LeetCode, DataLemur and HackerRank. Only titles and links are stored
- `art.js`: the dot pictures, one letter per dot
- `design/SKILL.md`: the design guide the look follows
- `engine.js`, `worker.js`, `dbcore.js`: run SQL in the browser and check answers
- `store.js`, `login.js`, `config.js`: progress and login
- `app.js`, `style.css`: pages and look
- `tools/build_data.py`: made the CSV files from the source data

Only the lessons have a build step. To run it locally: `python3 -m http.server`, then open `http://localhost:8000`.

## Writing a lesson

A lesson starts with `# id | Title | minutes | practice question ids | goal`. After that:

- A plain line is a paragraph, `## ` a heading, `- ` a list and `| a | b |` a table.
- ` ```run company ` is a live SQLite example on the `company`, `retail` or `web` tables. `lab` gives it a writable copy that resets.
- ` ```my `, ` ```pg ` and ` ```ms ` right after an example hold its MySQL, PostgreSQL and SQL Server versions. Leave them out when the SQL is the same. `LIMIT` and `AVG` are changed for SQL Server by the build.
- ` ```fail lab ` is an example that fails on purpose, and ` ```code ` one that does not run.
- ` ```try company ` is an exercise: a `task:` line, a `hint:` line, then the answer.
- `!trap`, `!db` and `!say` are notes. `? ` starts a quick check, with `- ` for wrong answers, `* ` for the right one and `= ` for the reason. `+ ` adds a line to "Remember".

Keep the lesson ids. Saved progress and the practice questions point to them.

## Credits

- Data: [Online Retail II](https://doi.org/10.24432/C5CG6D) (D. Chen) and [Online Shoppers Purchasing Intention](https://doi.org/10.24432/C5F88Q) (C. Sakar, Y. Kastro), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Both were changed for practice, as described on each dataset page. The company tables are invented.
- [sql.js](https://github.com/sql-js/sql.js) 1.17.0 and [supabase-js](https://github.com/supabase/supabase-js) 2.120.0, both MIT. See `licences/`.
