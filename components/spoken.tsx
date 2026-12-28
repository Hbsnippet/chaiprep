'use client';

import { useState } from 'react';
import { Message } from '@/components/message';
import { Md } from '@/components/text';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { saveSpoken, setDraft, useDraft, useProgress } from '@/lib/progress';
import type { SpokenQuestion } from '@/lib/types';

/** Answer in your own words, then tick what you covered and read a strong answer. */
export function Spoken({
  question: q,
  onScore,
}: {
  question: SpokenQuestion;
  onScore?: (n: number, of: number) => void;
}) {
  const draftKey = 'say-' + q.id;
  const notes = useDraft(draftKey);
  const before = useProgress().said[q.id];
  const [last, setLast] = useState(before); // the score from an earlier visit
  const [ticked, setTicked] = useState<boolean[] | null>(null); // null until the answer is opened

  const score = (next: boolean[]) => {
    setTicked(next);
    const n = next.filter(Boolean).length;
    saveSpoken(q.id, n, next.length);
    onScore?.(n, next.length);
  };
  const open = () => {
    setLast(before);
    score(q.points.map(() => false));
  };

  return (
    <div>
      <label htmlFor={draftKey} className="mb-2 block font-medium">
        Your answer in short notes (optional)
      </label>
      <Textarea
        id={draftKey}
        className="min-h-36 bg-card text-base"
        value={notes}
        onChange={(e) => setDraft(draftKey, e.target.value)}
      />
      {!ticked ? (
        <Button size="lg" className="mt-4" onClick={open}>
          Check my answer
        </Button>
      ) : (
        <div className="mt-10 space-y-8">
          <section>
            <h2 className="text-xl">What did you cover?</h2>
            <p className="mt-1 text-muted-foreground">
              Tick only what you actually said.
              {last && !onScore && ` Last time you covered ${last.n} of ${last.of}.`}
            </p>
            <ul className="mt-4 divide-y rounded-xl border bg-card">
              {q.points.map((point, i) => (
                <li key={i}>
                  <label className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-muted">
                    <Checkbox
                      className="mt-1 size-5 border-input"
                      checked={ticked[i]}
                      onCheckedChange={(on) => score(ticked.map((x, j) => (j === i ? on === true : x)))}
                    />
                    <span>
                      <Md>{point}</Md>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-medium" aria-live="polite">
              {ticked.filter(Boolean).length} of {ticked.length} covered
            </p>
          </section>
          <section>
            <h2 className="mb-2 text-xl">One strong answer</h2>
            <p className="max-w-prose">
              <Md>{q.sample}</Md>
            </p>
          </section>
          <Message kind="warn" title="What weak answers do">
            <p>
              <Md>{q.miss}</Md>
            </p>
          </Message>
        </div>
      )}
    </div>
  );
}
