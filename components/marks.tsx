import { Circle, CircleCheck, CircleDot, CircleMinus, CircleX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { LEVELS } from '@/content/topics';
import type { Level } from '@/lib/types';
import { cn } from '@/lib/utils';

/* How far along something is. The same five signs are used on every page. */
const MARKS = {
  done: [CircleCheck, 'Done', 'text-good'],
  tried: [CircleDot, 'Tried, not solved yet', 'text-warn'],
  open: [Circle, 'Not done', 'text-input'],
  wrong: [CircleX, 'Wrong', 'text-bad'],
  skipped: [CircleMinus, 'Skipped', 'text-muted-foreground'],
} as const;
export type MarkKind = keyof typeof MARKS;

/** decorative: something next to the mark already says it, such as a pressed button. */
type MarkProps = { kind: MarkKind; label?: string; decorative?: boolean; className?: string };
export function Mark({ kind, label, decorative, className }: MarkProps) {
  const [Icon, name, colour] = MARKS[kind];
  return (
    <Icon
      className={cn('size-5 shrink-0', colour, className)}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label ?? name })}
    />
  );
}

const LEVEL_STYLE: Record<Level, string> = {
  1: 'bg-good-soft text-good',
  2: 'bg-warn-soft text-warn',
  3: 'bg-bad-soft text-bad',
};
export function LevelBadge({ level }: { level: Level }) {
  return <Badge className={LEVEL_STYLE[level]}>{LEVELS[level]}</Badge>;
}
