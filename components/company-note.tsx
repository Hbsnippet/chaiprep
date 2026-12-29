import { SITE_NAME } from '@/lib/site';

export function CompanyNote() {
  return (
    <p className="mt-6 max-w-2xl text-sm text-muted-foreground">
      The company names come from DataLemur, NowCoder and a public list for LeetCode on GitHub. NowCoder half hides
      them, so those are the companies it means. We cannot confirm what a company asks today, and {SITE_NAME} is not
      connected to any of them. FAANG is DataLemur&apos;s label for Meta, Amazon, Apple, Netflix and Google at once, so
      its questions count for each of them.
    </p>
  );
}
