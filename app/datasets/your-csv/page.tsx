import { PageHeader } from '@/components/layout';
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
      <PageHeader
        title="Your own CSV"
        lead="Files are read in your browser and are not uploaded. They are gone when you close or reload the page."
        back={{ href: paths.datasets, text: 'Datasets' }}
      />
      <OwnCsv />
    </>
  );
}
