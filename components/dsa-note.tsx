import { SITE_NAME } from '@/lib/site';

/** Where the DSA list comes from. counts: from lib/dsa.ts */
export function DsaNote({ counts }: { counts: { premium: number; same: number; similar: number } }) {
  const locked = counts.premium - counts.same - counts.similar;
  return (
    <div className="mt-6 max-w-2xl space-y-3 text-sm text-muted-foreground">
      <p>
        This is every LeetCode question that is not SQL. Free ones open on LeetCode. Of the {counts.premium} that need
        LeetCode Premium, {counts.same} open the same question on LintCode, {counts.similar} open a similar free one,
        and {locked} have no good match yet. LintCode is a Chinese site with English questions. If a page opens in
        Chinese, choose Translate in your browser&apos;s menu.
      </p>
      <p>
        The company names come from a public list on GitHub. We cannot confirm what a company asks today, and{' '}
        {SITE_NAME} is not connected to any company or practice site here.
      </p>
    </div>
  );
}
