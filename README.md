# Sqlprep

Interview practice for data analysts and business analysts: SQL lessons, questions on real data, spoken questions and mock rounds. Everything runs in the browser. It works for guests, and login is optional.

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

- `questions.js`, `lessons.js`, `interview.js`, `datasets.js`: all content
- `problems.js`: links to problems on LeetCode, DataLemur and HackerRank. Only titles and links are stored
- `art.js`: the dot pictures, one letter per dot
- `design/SKILL.md`: the design guide the look follows
- `engine.js`, `worker.js`, `dbcore.js`: run SQL in the browser and check answers
- `store.js`, `login.js`, `config.js`: progress and login
- `app.js`, `style.css`: pages and look
- `tools/build_data.py`: made the CSV files from the source data

No build step. To run it locally: `python3 -m http.server`, then open `http://localhost:8000`.

## Credits

- Data: [Online Retail II](https://doi.org/10.24432/C5CG6D) (D. Chen) and [Online Shoppers Purchasing Intention](https://doi.org/10.24432/C5F88Q) (C. Sakar, Y. Kastro), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Both were changed for practice, as described on each dataset page. The company tables are invented.
- [sql.js](https://github.com/sql-js/sql.js) 1.17.0 and [supabase-js](https://github.com/supabase/supabase-js) 2.120.0, both MIT. See `licences/`.
