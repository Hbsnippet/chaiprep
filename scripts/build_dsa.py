"""Makes content/dsa.json: every LeetCode problem that is not SQL, by name, level, topic and company. No problem text.

    git clone --depth 1 https://github.com/liquidslr/leetcode-company-wise-problems companies
    curl -LO https://raw.githubusercontent.com/doocs/leetcode/main/solution/result.json
    python3 scripts/build_dsa.py result.json companies

Free questions to open instead of Premium ones are picked by us, in content/dsa-free.json.
Row: [number, slug, title, level 1-3, topics, companies, premium 0-1], the ones linked to most companies first."""
import csv
import json
import pathlib
import sys
from collections import Counter

# A problem gets every group that one of its tags is in. The first group it has is the one shown in the table.
GROUPS = {
    'Linked list': ['Linked List', 'Doubly-Linked List'],
    'Trees': ['Tree', 'Binary Tree', 'Binary Search Tree', 'Tree DP', 'Trie', 'Segment Tree', 'Binary Indexed Tree'],
    'Graphs': ['Graph', 'Union Find', 'Topological Sort', 'Shortest Path', 'Breadth-First Search', 'Depth-First Search'],
    'Backtracking': ['Backtracking'],
    'Dynamic programming': ['Dynamic Programming', 'Memoization'],
    'Sliding window': ['Sliding Window'],
    'Two pointers': ['Two Pointers'],
    'Binary search': ['Binary Search'],
    'Heap': ['Heap (Priority Queue)'],
    'Stack and queue': ['Stack', 'Monotonic Stack', 'Queue', 'Monotonic Queue'],
    'Greedy': ['Greedy'],
    'Design': ['Design', 'Data Stream', 'Iterator'],
    'Bits and math': ['Bit Manipulation', 'Math', 'Number Theory', 'Combinatorics', 'Geometry', 'Game Theory'],
    'Concurrency': ['Concurrency'],
    'JavaScript': ['JavaScript'],
    'Shell and pandas': ['Shell', 'pandas'],
    'Hash table': ['Hash Table'],
    'Strings': ['String', 'String Matching'],
    'Arrays': ['Array', 'Matrix', 'Prefix Sum', 'Sorting'],
}
NAMES = {
    'tcs': 'TCS', 'X': 'Twitter', 'Walmart Labs': 'Walmart', 'MindTree': 'Mindtree', 'Netsuite': 'NetSuite',
    'Warnermedia': 'WarnerMedia', 'zeta suite': 'Zeta', 'blinkit': 'Blinkit', 'carwale': 'CarWale', 'ciena': 'Ciena',
    'fourkites': 'FourKites', 'instabase': 'Instabase', 'jio': 'Jio', 'josh technology': 'Josh Technology',
    'opentext': 'OpenText', 'oyo': 'OYO', 'peak6': 'PEAK6', 'persistent systems': 'Persistent Systems',
    'razorpay': 'Razorpay', 'smartnews': 'SmartNews', 'thoughtspot': 'ThoughtSpot', 'Pwc': 'PwC',
}  # fmt: skip
SKIP = {'PornHub'}

result, companies = map(pathlib.Path, sys.argv[1:])
problems = [p for p in json.loads(result.read_text('utf8')) if p['category'] != 'Database']
asked = {p['question_title_slug']: set() for p in problems}
for file in companies.glob('*/*.csv'):
    if file.parent.name in SKIP:
        continue
    with file.open(encoding='utf-8-sig') as f:
        for row in csv.DictReader(f):
            slug = row['Link'].rstrip('/').rsplit('/', 1)[-1]
            if slug in asked:
                asked[slug].add(NAMES.get(file.parent.name, file.parent.name))

count = Counter(name for names in asked.values() for name in names)
names = sorted(count, key=lambda n: (-count[n], n))
number = {n: i for i, n in enumerate(names)}
groups = list(GROUPS)
rows = []
for p in problems:
    tags = set(p['tags_en'])
    if p['category'] != 'Algorithms':
        tags = {p['category']}  # these are practised on their own, not as DSA
    rows.append([
        int(p['frontend_question_id']),
        p['question_title_slug'],
        p['title_en'].replace('\u200c', '').strip(),
        ['Easy', 'Medium', 'Hard'].index(p['difficulty_en']) + 1,
        [i for i, g in enumerate(groups) if tags & set(GROUPS[g])],
        sorted(number[n] for n in asked[p['question_title_slug']]),
        int(p['paid_only']),
    ])  # fmt: skip
rows.sort(key=lambda r: (-len(r[5]), r[0]))
line = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
out = '{"topics":%s,\n"companies":%s,\n"rows":[\n%s\n]}\n' % (line(groups), line(names), ',\n'.join(map(line, rows)))
pathlib.Path('content/dsa.json').write_text(out, 'utf8')
print(len(rows), 'problems,', len(names), 'companies')
