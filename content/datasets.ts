/* Practice datasets. Tables list [column, meaning]. */
import type { Dataset, DatasetId } from '@/lib/types';

export const DATASETS: Record<DatasetId, Dataset> = {
retail:{name:'UK online store orders',real:true,size:'39,586 item lines, 2,146 invoices, 300 customers',span:'December 2009 to 9 December 2011',
 about:'Real orders from a UK online shop that sells gifts, mostly to trade buyers. It has missing customers, cancellations, fees mixed in with products and some very large orders.',
 tables:{
  customers:{file:'retail_customers.csv',cols:[['customer_id','one row per customer'],['country','where they are based']]},
  orders:{file:'retail_orders.csv',cols:[['invoice','one row per invoice'],['customer_id','NULL for guests'],['order_date','YYYY-MM-DD HH:MM'],['is_cancelled','1 = cancellation']]},
  order_items:{file:'retail_order_items.csv',cols:[['invoice','links to orders'],['stock_code','links to products'],['quantity','negative on cancellations'],['unit_price','in pounds']]},
  products:{file:'retail_products.csv',cols:[['stock_code','POST, DOT and M are charges'],['description','product name']]}},
 changes:'Sampled from about 1 million rows: 240 UK customers, 60 from other countries (chosen on purpose, so country shares are not the store\'s real shares), and 60 invoices with no customer. Exact duplicate rows were removed, text was tidied, and the single table was split into four.',
 credit:'Chen, D. (2012). Online Retail II. UCI Machine Learning Repository.',link:'https://doi.org/10.24432/C5CG6D',
 brief:{title:'Project: where did the revenue go?',goal:'The owner says "this year feels slower". Find out if that is true, and what to do.',steps:['Check the date range and pick two periods that can be compared fairly.','Compare revenue, orders and average order value for both.','Split the change by country, then by customer. Look closely at anything called "Manual".','Find customers who bought in the first period and not in the second. What were they worth?','Write three sentences for the owner: what happened, why, and what you suggest.']},
 start:"SELECT o.invoice, o.order_date, c.country, p.description, i.quantity, i.unit_price\nFROM orders o\nJOIN order_items i ON i.invoice = o.invoice\nJOIN products p ON p.stock_code = i.stock_code\nLEFT JOIN customers c ON c.customer_id = o.customer_id\nLIMIT 20;"},
web:{name:'Shopping website visits',real:true,size:'12,330 sessions',span:'One year, no January or April',
 about:'Real visits to an online shop. Each row is one session: who came, what they looked at, and whether they bought.',
 tables:{sessions:{file:'web_sessions.csv',cols:[['session_id','one row per visit'],['month','Feb to Dec, as text'],['visitor_type','New_Visitor, Returning_Visitor, Other'],['region','a code'],['traffic_type','source, as a code'],['is_weekend','1 = weekend'],['admin_pages','account pages seen'],['info_pages','information pages seen'],['product_pages','product pages seen'],['product_seconds','time on product pages'],['bounce_rate','average for pages seen'],['exit_rate','average for pages seen'],['page_value','average page value'],['special_day','closeness to a day like Mother\'s Day, 0 to 1'],['purchased','1 = bought']]}},
 changes:'All rows kept. A session number was added, columns were renamed, two time columns were left out, and numbers were rounded. The source gives regions and traffic types only as codes.',
 credit:'Sakar, C. and Kastro, Y. (2018). Online Shoppers Purchasing Intention Dataset. UCI Machine Learning Repository.',link:'https://doi.org/10.24432/C5F88Q',
 brief:{title:'Project: who should the shop win back?',goal:'The marketing lead can pay for one campaign. Choose the visitors it should target.',steps:['Find overall conversion, then conversion by visitor type, month and traffic source.','List segments with many sessions and low conversion. Leave out tiny ones.','Check if each gap holds inside both new and returning visitors.','Estimate the extra purchases if one segment rose to the overall average.','Recommend one segment, and say what you would test and measure.']},
 start:"SELECT visitor_type, month, COUNT(*) AS sessions, SUM(purchased) AS purchases\nFROM sessions\nGROUP BY visitor_type, month\nORDER BY sessions DESC\nLIMIT 20;"},
company:{name:'Small company (made up)',real:false,size:'18 employees, 5 departments',span:'hired 2015 to 2023',
 about:'A tiny invented company for warming up. Small enough to check answers by eye, with the ties and gaps that interviewers like.',
 tables:{employees:{file:'company_employees.csv',cols:[['employee_id','one row per person'],['name',''],['department_id','NULL for two people'],['manager_id','employee_id of the manager'],['salary','per month'],['hire_date','YYYY-MM-DD']]},departments:{file:'company_departments.csv',cols:[['department_id',''],['department_name',''],['city','']]}},
 start:"SELECT e.name, d.department_name, e.salary\nFROM employees e\nLEFT JOIN departments d ON d.department_id = e.department_id\nORDER BY e.salary DESC;"}
};
