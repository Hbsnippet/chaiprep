import { useId, type SVGProps } from 'react';
import { cn } from '@/lib/utils';

type DotPatternProps = SVGProps<SVGSVGElement> & {
  /** Space between dots. */
  gap?: number;
  /** Radius of a dot. */
  cr?: number;
};

/**
 * Magic UI's DotPattern (licences/magic-ui.txt), drawn the way its GridPattern is: one repeated SVG tile. The original
 * makes an element for every dot, which is thousands on a wide screen, and needs an animation library that we don't use.
 */
export function DotPattern({ gap = 20, cr = 1.1, className, ...props }: DotPatternProps) {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 size-full fill-foreground/30', className)}
      {...props}
    >
      <defs>
        <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
          <circle cx={gap / 2} cy={gap / 2} r={cr} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
    </svg>
  );
}
