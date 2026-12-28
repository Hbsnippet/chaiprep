// Copies SQLite (sql.js) from node_modules into public/sql, where the worker loads it. Runs after npm install.
import { copyFileSync, mkdirSync } from 'node:fs';

const from = 'node_modules/sql.js/dist/';
const to = 'public/sql/';

mkdirSync(to, { recursive: true });
for (const file of ['sql-wasm.js', 'sql-wasm.wasm', 'sql-asm.js']) copyFileSync(from + file, to + file);
