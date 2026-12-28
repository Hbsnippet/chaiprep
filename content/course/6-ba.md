# ba-requirements | Getting to the real requirement | 8 | ; vague-request,stakeholder-conflict | Find the decision behind a request
Stakeholders usually ask for a solution: "I need a dashboard." Your job is to find the decision behind it.
## Five questions to ask
- What decision will you make with this?
- What do you do today, and where does it go wrong?
- Who else uses it, and do they agree on the definitions?
- What would make you say this worked?
- What happens if we do nothing?
## Sort what you hear
| Kind | What it says | Example |
| Business | why we are doing this | cut late deliveries by a third |
| Functional | what the system does | send an alert when an order is 2 days late |
| Non-functional | how well it does it | the page loads in 2 seconds |
| Constraint | a limit you must accept | live before March, no new staff |
!trap Writing down everything a person says is note-taking, not analysis. Read each requirement back and ask "how would we test this?". If nobody can answer, it is not ready.
? "The report must open in under 3 seconds." What kind of requirement is it?
- Business
- Functional
* Non-functional
= It says how well the system works, not what it does.
? A manager says "I need a dashboard." What do you ask first?
- Which colours do you like?
* What will you decide with it?
- When do you need it?
= The decision tells you what the dashboard must show, or whether you need one at all.
!say "Before I agree to a dashboard, I would ask which decision it changes, and who makes it."
+ Find the decision behind the request.
+ A requirement is ready when you can test it.

# ba-stories | User stories and acceptance criteria | 8 | ; write-story,uat-fail | Write a story a developer can build and a tester can check
A user story says who, what and why: "As a **support agent**, I want to **see a customer's last five orders**, so that **I can answer without switching screens**."
## Make it testable
Acceptance criteria say when the story is done. The usual form is Given, When, Then.
- **Given** the customer has 8 orders, **when** the agent opens the profile, **then** the 5 newest show, newest first.
- **Given** the customer has no orders, **when** the agent opens the profile, **then** the page says "No orders yet".
- **Given** an order was cancelled, **when** it appears in the list, **then** it is marked as cancelled.
## Check the rule on real data
You can try the first rule before anyone builds it:
```run retail
SELECT invoice, order_date, is_cancelled
FROM orders
WHERE customer_id = 13081
ORDER BY order_date DESC
LIMIT 5;
```
!trap The happy path alone is not enough. Interviewers look for the empty case, the error case and the permission case.
? What does "so that" add to a user story?
* The reason, so the team can suggest a better way
- The deadline
- The name of the tester
= Without a reason, nobody can tell whether the story is worth building.
? Which one is a good acceptance criterion?
- The page should be easy to use
* Given no orders, when the profile opens, then it says "No orders yet"
- The developer has finished
= A tester can check it with a clear yes or no.
+ Who, what and why.
+ Given, When, Then, for the empty and error cases too.

# ba-metrics | Defining a metric nobody can argue with | 7 | cancel-rate,repeat-rate ; define-active,two-numbers | Define a number so two people get the same answer
A good metric definition answers five things.
- What is counted?
- What is it divided by?
- Over what period?
- Who is left out?
- Which table does it come from?
## One name, two honest numbers
"Repeat rate" sounds clear. Here are two versions from the same store:
```run retail
WITH p AS (
  SELECT customer_id,
         SUM(CASE WHEN is_cancelled = 0 THEN 1 ELSE 0 END) AS completed,
         COUNT(*) AS all_invoices
  FROM orders
  WHERE customer_id IS NOT NULL
  GROUP BY customer_id
  HAVING SUM(1 - is_cancelled) >= 1
)
SELECT ROUND(100.0 * SUM(CASE WHEN completed >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) AS completed_only,
       ROUND(100.0 * SUM(CASE WHEN all_invoices >= 2 THEN 1 ELSE 0 END) / COUNT(*), 1) AS counting_cancellations
FROM p;
```
Neither is wrong. They answer different questions, so write down which one you use.
!trap Pair each target with a guardrail. If support is measured on tickets closed per hour, also track tickets reopened, or people will close them too early.
? Marketing says 10,000 active users and Product says 7,000. What do you do first?
- Take the average
* Compare how each team defines "active"
- Use the bigger number
= Two teams with two definitions is the most likely cause.
? You reward drivers for fast deliveries. What is a good guardrail?
* Damaged parcels
- Number of drivers
- Fuel price
= It shows whether speed is hurting quality.
+ Define what, divided by what, when, who, and from where.
+ Give each target a guardrail.

# ba-process | Mapping a process and its gaps | 7 | ; process-map,missing-data | Show how work flows today and what must change
Map the process as it is today before you design the new one. Follow one real case from start to finish. Write down who does each step, which tool they use, and where it waits.
- **As-is:** what happens now, including the workarounds.
- **To-be:** what should happen.
- **Gap:** what must change in people, process, data or systems.
## Use data to pick the step worth fixing
For returns in this store, start with how often and how much:
```run retail
SELECT strftime('%Y', o.order_date) AS year,
       COUNT(DISTINCT o.invoice) AS cancellations,
       ROUND(-SUM(i.quantity * i.unit_price), 0) AS value
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 1
GROUP BY strftime('%Y', o.order_date);
```
```my
SELECT YEAR(o.order_date) AS year,
       COUNT(DISTINCT o.invoice) AS cancellations,
       ROUND(-SUM(i.quantity * i.unit_price), 0) AS value
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 1
GROUP BY YEAR(o.order_date);
```
```pg
SELECT EXTRACT(YEAR FROM o.order_date) AS year,
       COUNT(DISTINCT o.invoice) AS cancellations,
       ROUND(-SUM(i.quantity * i.unit_price), 0) AS value
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 1
GROUP BY EXTRACT(YEAR FROM o.order_date);
```
```ms
SELECT YEAR(o.order_date) AS year,
       COUNT(DISTINCT o.invoice) AS cancellations,
       ROUND(-SUM(i.quantity * i.unit_price), 0) AS value
FROM orders o
JOIN order_items i ON i.invoice = o.invoice
WHERE o.is_cancelled = 1
GROUP BY YEAR(o.order_date);
```
Be careful with 2009. The data only starts in December of that year.
!trap A manager describes the process as designed. The person doing the work knows how it really goes. Talk to both.
? Staff copy orders into a spreadsheet because the system is slow. Where does that belong?
* In the as-is map
- In the to-be map
- Leave it out, it is not official
= Workarounds are the most useful thing on the map. They show where the system fails.
? What is a gap?
- A missing row
* The difference between today and the target
- A holiday in the plan
= Each gap becomes a change to people, process, data or systems.
+ Map today first, with its workarounds.
+ Use data to choose which step to fix.

# ba-priorities | Choosing what comes first | 7 | ; prioritise,say-no | Rank requests and say no with a reason
Everything is urgent to the person who asked. You need a method that you can explain.
## MoSCoW
Sort requirements into Must, Should, Could and Won't this time. It only works if "Must" means the release fails without it.
## RICE
Score each idea: reach × impact × confidence ÷ effort. Use it to compare options, not to end the discussion.
| Idea | Reach | Impact | Confidence | Effort | Score |
| Fix the checkout error | 2,000 | 2 | 80% | 2 | 1,600 |
| New home page | 5,000 | 1 | 50% | 5 | 500 |
Reach can come from data. If two teams want a fix for different visitors, count them:
```run web
SELECT visitor_type, COUNT(*) AS sessions,
       COUNT(*) - SUM(purchased) AS left_without_buying
FROM sessions
GROUP BY visitor_type
ORDER BY sessions DESC;
```
!trap If everything is a Must, nothing is prioritised. Ask "if we could ship only one of these on Friday, which one?"
? An idea reaches 1,000 people, with impact 2, confidence 50% and effort 4. What is its RICE score?
* 250
- 500
- 4,000
= 1,000 × 2 × 0.5 ÷ 4.
? A director wants a "Could" item now. What is the best answer?
- Yes, because they are the director
* "We can. Which Must should move out to make room?"
- "No."
= Show the trade and let them choose.
+ A Must is something the release fails without.
+ Show the trade when you say no.
