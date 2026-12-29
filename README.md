<div align="center">

<img src="public/icon.svg" width="72" alt="">

# CodeUnlocked

### Every LeetCode question, with free matches for most Premium ones

4,156 LeetCode questions in DSA and SQL. Pick your company, solve, tick it off.<br>
Free. No login. Nothing to set up.

## [Start solving →](https://hbsnippet.github.io/sqlprep/)

[DSA questions](https://hbsnippet.github.io/sqlprep/dsa/) · [SQL questions](https://hbsnippet.github.io/sqlprep/problems/) · [SQL lessons](https://hbsnippet.github.io/sqlprep/lessons/) · [Mock interview](https://hbsnippet.github.io/sqlprep/mock/) · [Companies](https://hbsnippet.github.io/sqlprep/companies/)

<a href="https://hbsnippet.github.io/sqlprep/"><img src="public/share.png" alt="CodeUnlocked: every LeetCode question, with free matches for most Premium ones"></a>

</div>

## This query looks right. It returns nobody.

```sql
-- Who is not a manager?
SELECT name
FROM employees
WHERE employee_id NOT IN (
  SELECT manager_id FROM employees
);
```

No error, no warning, just an empty result. One `NULL` in `manager_id` is enough to break it, and this is the kind of trap interviewers love.

Being told "wrong answer" teaches you nothing. **CodeUnlocked shows you the mistake behind it**, so you don't make it in the interview.

**[Try to fix it →](https://hbsnippet.github.io/sqlprep/problems/not-managers/)**

## Everything you need to get ready

### 🧠 Get through the coding round
**Every LeetCode question that is not SQL**, 3,833 of them, by company, topic and level. For 488 of the 578 Premium ones you get a free question to open instead: the same one, or a similar one, and the list says which. [See the DSA list →](https://hbsnippet.github.io/sqlprep/dsa/)

### 📘 Learn SQL from zero
**51 short lessons** in five stages, 5 to 10 minutes each. Read a little, run a real query, check yourself. Pick SQLite, MySQL, PostgreSQL or SQL Server and the lessons show the commands for it. [See the lessons →](https://hbsnippet.github.io/sqlprep/lessons/)

### 🧩 Practise on data that fights back
**46 problems of our own**, 36 of them on real store orders and website visits, complete with missing customers, cancellations and odd charges. Add every LeetCode SQL problem and picks from DataLemur, NowCoder and HackerRank and you have **476 in one list** to tick off, with a company search. [Solve one →](https://hbsnippet.github.io/sqlprep/problems/)

### 🗂️ Know what to practise
**Three lists to follow from top to bottom:** [Business Analyst 25](https://hbsnippet.github.io/sqlprep/lists/business-analyst-25/), [SQL interview in 7 days](https://hbsnippet.github.io/sqlprep/lists/sql-interview-7-days/) and [common JOIN mistakes](https://hbsnippet.github.io/sqlprep/lists/join-mistakes/).

### 🔥 Come back every day
**A question of the day, a streak and badges.** Every answer you check is kept, next to your own notes.

### 🐞 Catch the bug before your boss does
**12 queries that run perfectly and give the wrong answer.** Find out why. [Fix a query →](https://hbsnippet.github.io/sqlprep/fix/)

### ⏱️ Sit the interview before the interview
**Five questions, 40 minutes, no hints.** Three in SQL, two spoken. [Start a mock round →](https://hbsnippet.github.io/sqlprep/mock/)

### 💬 Know what to say, not just what to type
**33 spoken questions**, each with a strong answer and what weak ones get wrong. [Practise out loud →](https://hbsnippet.github.io/sqlprep/interview/)

### 💼 Going for business analyst?
**A 12-lesson path** on requirements, stakeholders and the SQL you need. [Take the path →](https://hbsnippet.github.io/sqlprep/business-analyst/)

### 📂 Bring your own data
Open any CSV and query it on the spot. **It never leaves your device.** [Open a file →](https://hbsnippet.github.io/sqlprep/datasets/your-csv/)

## Your next interview is closer than you think

Your first lesson takes less than 10 minutes.

### [Start free at hbsnippet.github.io/sqlprep →](https://hbsnippet.github.io/sqlprep/)

---

<sub>[Report a problem or share an idea](https://github.com/Hbsnippet/sqlprep/issues) · [For developers](docs/DEVELOPMENT.md) · [Credits](docs/CREDITS.md)<br>
Real data: Online Retail II and Online Shoppers Purchasing Intention, UCI Machine Learning Repository, CC BY 4.0, changed for practice. CodeUnlocked is not connected to the companies or practice sites it mentions.</sub>
