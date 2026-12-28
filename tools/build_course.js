/* Turns course/*.md into lessons.js. Run from the site folder: node tools/build_course.js */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const STAGES = [
  ['1-start', 'start', 'Start here', 'No experience needed. Read tables, pick columns and filter rows.'],
  ['2-easy', 'easy', 'Easy', 'Totals, groups, joins and dates. This covers most daily analyst work.'],
  ['3-medium', 'medium', 'Medium', 'Subqueries, CTEs and the mistakes interviewers look for.'],
  ['4-build', 'build', 'Build and change data', 'Create tables, add and change rows, and keep data safe.'],
  ['5-hard', 'hard', 'Hard', 'Window functions, retention, slow queries and warehouse design.'],
  ['6-ba', 'ba', 'Business analyst skills', 'Requirements, user stories, metrics and priorities. No coding needed.']
];

/* SQL Server spelling for examples that have no hand-written version. */
function toMs(sql) {
  let s = sql
    .replace(/\bWITH RECURSIVE\b/g, 'WITH')
    .replace(/\bAVG\(((?:[a-z]\.)?[a-z_]+)\)/g, 'AVG(1.0 * $1)')
    .replace(/\bLENGTH\(/g, 'LEN(')
    .replace(/\bSUBSTR\(/g, 'SUBSTRING(')
    .replace(/\bAS INTEGER\)/g, 'AS INT)');
  const lim = /\n?[ ]*LIMIT (\d+)(?: OFFSET (\d+))?(;?)\s*$/.exec(s);
  if (lim) {
    const head = s.slice(0, lim.index), depth0 = head.slice(head.lastIndexOf('\nSELECT') + 1);
    if (/\nORDER BY/.test(depth0)) s = `${head}\nOFFSET ${lim[2] || 0} ROWS FETCH NEXT ${lim[1]} ROWS ONLY${lim[3]}`;
    else { const i = head.lastIndexOf('SELECT'); s = head.slice(0, i) + 'SELECT TOP ' + lim[1] + head.slice(i + 6) + lim[3]; }
  }
  if (/^CREATE VIEW/m.test(s)) s = s.replace(/(^CREATE VIEW[\s\S]*?;)\n/m, '$1\nGO\n');
  return s;
}

function parse(text, stage) {
  const out = []; let L = null, b = null;
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i], bad = m => { throw new Error(`${stage}:${i + 1} ${m}: ${s}`); };
    if (!s.trim()) { b = null; continue; }
    if (s.startsWith('# ')) {
      const [id, title, mins, qs, goal] = s.slice(2).split('|').map(x => x.trim());
      if (!goal) bad('lesson line needs 5 parts');
      const [q, iq] = qs.split(';').map(x => x.split(',').map(y => y.trim()).filter(Boolean));
      L = { id, track: stage === 'ba' ? 'ba' : 'sql', stage, title, mins: +mins, goal, body: [], recap: [] };
      if (q.length) L.qs = q; if (iq && iq.length) L.iqs = iq;
      out.push(L); b = null; continue;
    }
    const add = x => { L.body.push(x); b = x; };
    if (s.startsWith('```')) {
      const [kind, ...args] = s.slice(3).trim().split(/\s+/), code = [];
      while (lines[++i] !== '```') { if (i >= lines.length) bad('code block not closed'); code.push(lines[i]); }
      if (/^(my|pg|ms)$/.test(kind)) {
        const t = L.body[L.body.length - 1], at = { run: 3, code: 2 }[t && t[0]];
        if (!at) bad('variant without an example');
        t[at] = t[at] || {}; for (const k of [kind, ...args]) t[at][k] = code.join('\n');
      } else if (kind === 'run') add(['run', args[0], code.join('\n')]);
      else if (kind === 'code') add(['code', code.join('\n')]);
      else if (kind === 'fail') add(['fail', args[0], code.join('\n')]);
      else if (kind === 'try') {
        if (!/^task: /.test(code[0]) || !/^hint: /.test(code[1])) bad('try needs task and hint');
        add(['try', args[0], code[0].slice(6), code[1].slice(6), code.slice(2).join('\n'), args[1] === 'ordered' ? 1 : 0]);
      } else bad('unknown block');
      b = null; continue;
    }
    if (s.startsWith('## ')) add(['h', s.slice(3)]);
    else if (s.startsWith('? ')) add(['quiz', s.slice(2), [], -1, '']);
    else if (b && b[0] === 'quiz' && /^[-*] /.test(s)) { if (s[0] === '*') b[3] = b[2].length; b[2].push(s.slice(2)); }
    else if (b && b[0] === 'quiz' && s.startsWith('= ')) b[4] = s.slice(2);
    else if (s.startsWith('+ ')) L.recap.push(s.slice(2));
    else if (s.startsWith('| ')) { const r = s.replace(/^\||\|\s*$/g, '').split('|').map(x => x.trim()); if (b && b[0] === 'table') b[1].push(r); else add(['table', [r]]); }
    else if (s.startsWith('- ')) { if (b && b[0] === 'list') b[1].push(s.slice(2)); else add(['list', [s.slice(2)]]); }
    else if (/^!(db|trap|say) /.test(s)) { const k = s.slice(1, s.indexOf(' ')); add([k, s.slice(k.length + 2)]); }
    else if (/^[!`*]/.test(s) && !/^(`[^`]|\*\*)/.test(s)) bad('unknown line');
    else add(['p', s]);
  }
  for (const l of out) for (const x of l.body) {
    if (x[0] === 'quiz' && (x[3] < 0 || x[2].length < 2 || !x[4])) throw new Error(`${l.id}: incomplete quiz: ${x[1]}`);
    if (x[0] === 'table' && x[1].some(r => r.length !== x[1][0].length)) throw new Error(`${l.id}: uneven table`);
    if (x[0] === 'run' && !(x[3] && x[3].ms)) { const m = toMs(x[2]); if (m !== x[2]) (x[3] = x[3] || {}).ms = m; }
  }
  return out;
}

const lessons = STAGES.flatMap(([f, id]) => parse(fs.readFileSync(path.join(root, 'course', f + '.md'), 'utf8'), id));
const ids = lessons.map(l => l.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
if (twice.length) throw new Error('Repeated lesson ids: ' + twice);
const stages = STAGES.map(([, id, title, text]) => ({ id, title, text }));
const TOPICS = { select: 'Select and filter', groupby: 'Group by', having: 'Having', joins: 'Joins', fanout: 'Join traps', nulls: 'NULLs', case: 'Case', dates: 'Dates', subqueries: 'Subqueries and CTEs', ranking: 'Ranking', windows: 'Windows', selfjoin: 'Self joins', cleaning: 'Data checks', cohorts: 'Cohorts', metricdrop: 'Metric drops' };
fs.writeFileSync(path.join(root, 'lessons.js'), '/* Made by tools/build_course.js from the files in course/. Edit those, not this. */\n'
  + 'window.STAGES = ' + JSON.stringify(stages) + ';\n'
  + 'window.TOPICS = ' + JSON.stringify(TOPICS) + ';\n'
  + 'window.LESSONS = [\n' + lessons.map(l => JSON.stringify(l)).join(',\n') + '\n];\n');
const n = k => lessons.reduce((a, l) => a + l.body.filter(x => x[0] === k).length, 0);
console.log(stages.map(s => s.id + ' ' + lessons.filter(l => l.stage === s.id).length).join(', '), '| examples', n('run'), 'exercises', n('try'), 'quizzes', n('quiz'));
