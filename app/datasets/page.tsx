import { Database, FileUp, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Container, PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { DATASETS } from '@/content/datasets';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Real datasets for SQL practice',
  description:
    'Practise SQL in the browser on real store orders and website visits, with project briefs you can talk about in interviews. Or open your own CSV from Kaggle.',
  path: paths.datasets,
});

export default function DatasetsPage() {
  return (
    <>
      <PageHeader title="Datasets" lead="Explore freely, or follow a project brief you can talk about in interviews." />
      <Container className="grid gap-5 py-10 md:grid-cols-2">
        {Object.entries(DATASETS).map(([id, d]) => (
          <DataCard
            key={id}
            icon={Database}
            title={d.name}
            href={paths.dataset(id)}
            note={d.size}
            button="Open dataset"
          >
            {d.about}
          </DataCard>
        ))}
        <DataCard
          icon={FileUp}
          title="Your own CSV"
          href={paths.ownCsv}
          note="CSV or TSV, up to 40 MB"
          button="Open a file"
        >
          Download any dataset from Kaggle, open the CSV here and query it. The file never leaves your device.
        </DataCard>
      </Container>
    </>
  );
}

type DataCardProps = { icon: LucideIcon; title: string; href: string; note: string; button: string; children: string };
function DataCard({ icon: Icon, title, href, note, button, children }: DataCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2.5 text-xl">
          <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
          <h2>{title}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <p>{children}</p>
        <p className="mt-3 text-sm text-muted-foreground">{note}</p>
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline">
          <Link href={href}>{button}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
