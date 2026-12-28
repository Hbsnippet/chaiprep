'use client';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SQL_TYPE_IDS, SQL_TYPE_NAMES } from '@/content/topics';
import { sqlType } from '@/lib/browser';
import type { SqlType } from '@/lib/types';

export function SqlTypePicker() {
  const type = sqlType.use();
  return (
    <div>
      <p id="sql-type" className="mb-2 text-sm font-medium text-muted-foreground">
        Which SQL do you use?
      </p>
      <ToggleGroup
        type="single"
        variant="outline"
        spacing={2}
        className="flex-wrap"
        aria-labelledby="sql-type"
        value={type}
        onValueChange={(v) => v && sqlType.set(v as SqlType)}
      >
        {SQL_TYPE_IDS.map((id) => (
          <ToggleGroupItem key={id} value={id}>
            {SQL_TYPE_NAMES[id]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
