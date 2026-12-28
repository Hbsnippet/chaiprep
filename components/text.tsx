import { Fragment } from 'react';

/** Our short texts use two marks: `code` and **bold**. */
export function Md({ children }: { children: string }) {
  return children.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    return part[0] === '`' ? (
      <code key={i}>{part.slice(1, -1)}</code>
    ) : (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    );
  });
}

const TOKENS =
  /(--[^\n]*)|('(?:[^']|'')*'?)|\b(SELECT|FROM|WHERE|GROUP|ORDER|BY|HAVING|LIMIT|OFFSET|FETCH|NEXT|ONLY|TOP|JOIN|LEFT|INNER|RIGHT|FULL|CROSS|ON|USING|AS|AND|OR|NOT|IN|IS|NULL|EXISTS|BETWEEN|LIKE|ILIKE|CASE|WHEN|THEN|ELSE|END|WITH|RECURSIVE|UNION|INTERSECT|EXCEPT|ALL|DISTINCT|OVER|PARTITION|ROWS|RANGE|UNBOUNDED|PRECEDING|FOLLOWING|CURRENT|ROW|DESC|ASC|COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|CAST|LAG|LEAD|ROW_NUMBER|RANK|DENSE_RANK|NTILE|CREATE|TABLE|TEMPORARY|VIEW|INDEX|TRIGGER|PROCEDURE|FUNCTION|ALTER|ADD|DROP|RENAME|COLUMN|TRUNCATE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|MERGE|PRIMARY|FOREIGN|KEY|REFERENCES|UNIQUE|CHECK|DEFAULT|INTEGER|INT|VARCHAR|DECIMAL|DATE|CONFLICT|DO|NOTHING|BEGIN|START|TRANSACTION|COMMIT|ROLLBACK|GRANT|REVOKE|TO|EXPLAIN|QUERY|PLAN|CALL|EXEC|GO|RETURNS|RETURN)\b|\b(\d+(?:\.\d+)?)\b/gi;

/** SQL with colours. The class names are the ones CodeMirror uses. */
export function Sql({ children }: { children: string }) {
  const out = [];
  let at = 0;
  for (const m of children.matchAll(TOKENS)) {
    if (m.index > at) out.push(children.slice(at, m.index));
    const kind = m[1] ? 'comment' : m[2] ? 'string' : m[3] ? 'keyword' : 'number';
    out.push(
      <span key={m.index} className={'tok-' + kind}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  out.push(children.slice(at));
  return out;
}
