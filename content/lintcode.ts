/* Free questions on LintCode, which has an English version, that train the same skill as a LeetCode Premium problem.
   Only number, title and a hint in our own words. All opened without an account in December 2026.
   Row: [number, title, hint] */
export const LINTCODE: [id: number, title: string, hint: string][] = [
[1921, "Players Who Never Recharge", "Find the players with no row in the recharges table. Uses LEFT JOIN with IS NULL, or NOT IN."],
[1928, "Analysis of Online Class I", "Find the first date each student came to class. Uses MIN and GROUP BY; for the last date, use MAX."],
[1929, "Analysis of Online Class II", "Find the device each student used the first time they logged in. Uses ROW_NUMBER or a join to the first date."],
[1937, "Consecutive Empty Boxes", "Find the empty boxes that have another empty box next to them. Uses a self join, or LAG and LEAD."],
[1939, "Resume Delivery I", "Find the students who never applied to one company. Uses NOT IN, or LEFT JOIN with IS NULL."],
[1957, "Inquire about courses starting before May 2020", "Find the courses created between two dates, with the end date left out. Uses WHERE on dates."],
[1958, "Query the courses that meet the conditions taught by the specified teacher", "Find one teacher’s courses with more than 500 students. Uses WHERE with AND."],
[1971, "Search for teachers whose email is empty", "Find the teachers with no email saved. Uses IS NULL."],
[1984, "Count the number of different teacher_id", "Count how many different teachers have a course. Uses COUNT(DISTINCT)."],
[1998, "Statistics for courses in January to May 2020", "Count the courses created from January to May 2020. Uses COUNT and WHERE on dates."],
[2027, "Query course creation date by 'year month'", "Show each date as text in another format. Uses DATE_FORMAT."],
[2041, "Search for information on courses taught by designated teachers", "Sort by teacher first, then by newest date when the teacher is the same. Uses ORDER BY on two columns."],
[2068, "Check the maximum age of teachers of different nationalities", "Find the oldest teacher in each country. Uses RANK, or a join to the maximum."],
[2069, "Search for the course name and number of students in the course with the highest number of students per instructor", "Find each teacher’s biggest course. Uses RANK, or a join to the maximum."],
[2075, "Check the number of teachers in different countries", "Count the teachers in each country and sort by the count, then by name. Uses COUNT and GROUP BY."],
[2076, "Search for teacher information based on national average age", "Find the countries where the average age is above the overall average. Uses HAVING with a subquery."],
[2079, "Count the total number of students in each teacher's course", "Add up the students of each teacher, with 0 for teachers without any. Uses LEFT JOIN, SUM and IFNULL."],
[2082, "Statistics on the number of courses taught by each teacher", "Count each teacher’s courses, sorted by the count and then by name. Uses LEFT JOIN and COUNT."],
[2093, "Check the portfolio of courses and teachers", "Pair every course with every teacher. Uses CROSS JOIN."],
[3606, "Query the Middle Node ID", "Find the tree nodes that are neither at the top nor at the end. Check for a parent and for children."],
[3608, "Overall Approval Rate of Friend Requests", "Divide accepted friend requests by all requests sent. Uses COUNT on two tables and ROUND."],
[3609, "Who Has the Most Friends", "Find the person with the most friends, whichever side of the request they are on. Uses UNION ALL and COUNT."],
[3615, "Data Median", "Find the middle value of a column. Uses ROW_NUMBER and COUNT."],
[3619, "Project Subtask", "Join tasks on back to back days into one project with a start and an end. Uses ROW_NUMBER to group the days."],
];

export const lintcodeUrl = (id: number | string) => `https://www.lintcode.com/problem/${id}/`;
