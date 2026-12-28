'use client';

import { useState } from 'react';
import { Md } from '@/components/text';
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
      <label htmlFor={draftKey}>Your answer in short notes (optional)</label>
      <textarea
        id={draftKey}
        className="ans"
        rows={5}
        value={notes}
        onChange={(e) => setDraft(draftKey, e.target.value)}
      />
      {!ticked ? (
        <p className="acts">
          <button type="button" className="btn" onClick={open}>
            Check my answer
          </button>
        </p>
      ) : (
        <div className="pts">
          <h2>What did you cover?</h2>
          <p className="foot">
            Tick only what you actually said.
            {last && !onScore && ` Last time you covered ${last.n} of ${last.of}.`}
          </p>
          {q.points.map((point, i) => (
            <label key={i} className="ck">
              <input
                type="checkbox"
                checked={ticked[i]}
                onChange={(e) => score(ticked.map((x, j) => (j === i ? e.target.checked : x)))}
              />
              <span>
                <Md>{point}</Md>
              </span>
            </label>
          ))}
          <p className="score" aria-live="polite">
            {ticked.filter(Boolean).length} of {ticked.length} covered
          </p>
          <h2>One strong answer</h2>
          <p>
            <Md>{q.sample}</Md>
          </p>
          <div className="box trap">
            <b>What weak answers do</b>
            <p>
              <Md>{q.miss}</Md>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
