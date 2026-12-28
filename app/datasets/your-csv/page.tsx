import Link from 'next/link';
import { OwnCsv } from '@/components/playground';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Run SQL on your own CSV file',
  description: 'Open a CSV file and query it with SQL in your browser. Free, and the file is never uploaded.',
  path: paths.ownCsv,
});

export default function OwnCsvPage() {
  return (
    <>
      <section className="band csvtop">
        <p className="back">
          <Link href={paths.datasets}>All datasets</Link>
        </p>
        <h1 className="sm">Your own CSV</h1>
        <p className="lead">
          Files are read in your browser and are not uploaded. They are gone when you close or reload the page.
        </p>
      </section>
      <OwnCsv />
    </>
  );
}
