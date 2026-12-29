import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  type CompletionContext,
  ifNotIn,
} from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { SQLite, sql } from '@codemirror/lang-sql';
import { bracketMatching, indentOnInput, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { drawSelection, EditorView, keymap, lineNumbers, placeholder } from '@codemirror/view';
import { classHighlighter } from '@lezer/highlight';
import type { TableInfo } from '@/lib/types';

/* The SQL editor. components/editor.tsx loads this file only when a page has an editor on it. */

const look = EditorView.theme({
  '&': { backgroundColor: 'transparent', color: 'var(--foreground)', fontSize: '14px' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '24px', overflowX: 'auto' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--foreground)' },
  '.cm-line': { padding: '0 16px 0 12px' },
  '.cm-gutters': { backgroundColor: 'var(--code)', color: 'var(--muted-foreground)', border: 'none' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 4px 0 16px', minWidth: '40px' },
  '.cm-cursor': { borderLeftColor: 'var(--foreground)' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': {
    backgroundColor: 'color-mix(in srgb, var(--primary) 25%, transparent)',
  },
  '.cm-placeholder': { color: 'var(--muted-foreground)' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--accent)' },
  '.cm-tooltip': {
    backgroundColor: 'var(--popover)',
    color: 'var(--popover-foreground)',
    border: '1px solid var(--border)',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  '.cm-tooltip-autocomplete > ul > li': { padding: '4px 10px' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: 'var(--accent)',
    color: 'var(--accent-foreground)',
  },
});

const KEYWORDS =
  'SELECT,DISTINCT,FROM,WHERE,GROUP BY,HAVING,ORDER BY,LIMIT,JOIN,LEFT JOIN,ON,USING,AS,AND,OR,NOT,IN,IS NULL,IS NOT NULL,NOT EXISTS,EXISTS,BETWEEN,LIKE,CASE,WHEN,THEN,ELSE,END,WITH,UNION ALL,OVER,PARTITION BY,DESC,COUNT,SUM,AVG,MIN,MAX,ROUND,COALESCE,CAST,LAG,LEAD,ROW_NUMBER,RANK,DENSE_RANK,NTILE,STRFTIME,DATE'.split(
    ',',
  );

type Options = {
  parent: HTMLElement;
  doc: string;
  label: string;
  hint: string;
  tables: TableInfo[];
  onChange: (value: string) => void;
  onRun: () => void;
};

export function createEditor({ parent, doc, label, hint, tables, onChange, onRun }: Options) {
  // our own list: CodeMirror's has hundreds of words that nobody here needs, and leaves out columns before FROM is written
  const columns = new Set(tables.flatMap((t) => t.cols.map(([name]) => name)));
  const words = [
    ...tables.map((t) => ({ label: t.name, detail: 'table', boost: 1 })),
    ...[...columns].map((label) => ({ label, detail: 'column', boost: 2 })),
    ...KEYWORDS.map((label) => ({ label })),
  ];
  // match one word at a time: completeFromList would read "SELECT dep" as one word because of labels like GROUP BY
  const suggest = (context: CompletionContext) => {
    const word = context.matchBefore(/\w+/);
    return word || context.explicit ? { from: word?.from ?? context.pos, options: words, validFor: /^\w*$/ } : null;
  };
  return new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        history(),
        drawSelection(),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion({
          icons: false,
          override: [ifNotIn(['String', 'LineComment', 'BlockComment'], suggest)],
        }),
        sql({ dialect: SQLite }),
        syntaxHighlighting(classHighlighter),
        placeholder(hint),
        keymap.of([
          { key: 'Mod-Enter', run: () => (onRun(), true) },
          ...closeBracketsKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          ...completionKeymap,
          indentWithTab,
        ]),
        EditorView.contentAttributes.of({
          'aria-label': `${label}. Tab indents. Press Escape, then Tab, to leave.`,
          autocapitalize: 'off',
          autocorrect: 'off',
          spellcheck: 'false',
        }),
        EditorView.updateListener.of((u) => u.docChanged && onChange(u.state.doc.toString())),
        look,
      ],
    }),
  });
}
