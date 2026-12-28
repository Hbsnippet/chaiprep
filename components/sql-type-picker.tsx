'use client';

import { SQL_TYPE_IDS, SQL_TYPE_NAMES } from '@/content/topics';
import { sqlType } from '@/lib/browser';

export function SqlTypePicker() {
  const type = sqlType.use();
  return (
    <fieldset className="types">
      <legend>Which SQL do you use?</legend>
      {SQL_TYPE_IDS.map((id) => (
        <label key={id} className={id === type ? 'on' : undefined}>
          <input type="radio" name="sql-type" value={id} checked={id === type} onChange={() => sqlType.set(id)} />
          {SQL_TYPE_NAMES[id]}
        </label>
      ))}
    </fieldset>
  );
}
