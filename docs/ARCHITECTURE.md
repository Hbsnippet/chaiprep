# How CodeUnlocked works

Every page is built ahead of time. There is no backend of our own: SQL runs in the visitor's browser.

## Architecture

```mermaid
flowchart LR
  subgraph Build["Build time (npm run build)"]
    C["content/<br/>lessons, questions"] --> L["lib/course.ts<br/>lib/problems.ts"] --> P["app/<br/>pages"]
  end
  P -->|static HTML and JS| W
  subgraph Browser["Visitor's browser"]
    W["components/workspace.tsx"] --> E["lib/engine.ts"]
    E <-->|messages| K["public/sql/worker.js<br/>SQLite (sql.js)"]
    W --> R["lib/progress.ts"]
    R --> S[("localStorage")]
  end
  D["public/data/*.csv"] -->|download| E
  R -.->|only when login is on| A["lib/account.ts"] -.-> B[("Supabase")]
```

## Pressing "Check answer"

```mermaid
sequenceDiagram
  actor V as Visitor
  participant W as workspace.tsx
  participant E as engine.ts
  participant K as worker.js
  participant P as progress.ts
  V->>W: Check answer
  W->>E: check(question, sql)
  E->>K: start SQLite, load CSV tables (first time only)
  E->>K: run the visitor's SQL
  K-->>E: result
  E->>K: run the reference SQL
  K-->>E: expected result
  E->>E: compare rows
  opt Wrong
    E->>K: run the known mistakes (traps)
    K-->>E: results, to pick an explanation
  end
  E-->>W: verdict
  W->>P: mark tries, and solved if right
  P->>P: save to localStorage
  W-->>V: message and result table
```
