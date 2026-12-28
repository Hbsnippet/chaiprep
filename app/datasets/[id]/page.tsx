import { notFound } from 'next/navigation';
import { Container, PageHeader } from '@/components/layout';
import { Playground } from '@/components/playground';
import { Md } from '@/components/text';
import { DATASETS } from '@/content/datasets';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';
import { tablesFor } from '@/lib/tables';
import type { DatasetId } from '@/lib/types';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DATASETS).map((id) => ({ id }));

const isDataset = (id: string): id is DatasetId => Object.hasOwn(DATASETS, id);

export async function generateMetadata({ params }: PageProps<'/datasets/[id]'>) {
  const { id } = await params;
  if (!isDataset(id)) return {};
  const { name, about } = DATASETS[id];
  return pageMeta({ title: `${name}: SQL practice dataset`, description: about, path: paths.dataset(id) });
}

export default async function DatasetPage({ params }: PageProps<'/datasets/[id]'>) {
  const { id } = await params;
  if (!isDataset(id)) notFound();
  const d = DATASETS[id];
  return (
    <>
      <PageHeader title={d.name} lead={d.about} back={{ href: paths.datasets, text: 'Datasets' }}>
        <p className="text-sm text-muted-foreground">
          {d.size}. {d.span}.
        </p>
      </PageHeader>
      <Playground db={id} tables={tablesFor(id)} start={d.start} runNow />
      {d.brief && (
        <div className="border-t bg-muted">
          <Container className="grid gap-10 py-12 lg:grid-cols-[3fr_2fr]">
            <section>
              <h2 className="text-2xl">{d.brief.title}</h2>
              <p className="mt-2 text-lg text-muted-foreground">{d.brief.goal}</p>
              <ol className="mt-5 list-decimal space-y-3 pl-5 marker:font-semibold marker:text-muted-foreground">
                {d.brief.steps.map((s) => (
                  <li key={s} className="pl-1">
                    <Md>{s}</Md>
                  </li>
                ))}
              </ol>
            </section>
            <section className="prose-links space-y-3 text-sm text-muted-foreground">
              <h2 className="text-lg text-foreground">About this data</h2>
              <p>
                <Md>{d.changes!}</Md>
              </p>
              <p>
                {d.credit} <a href={d.link}>Source</a>. Licence:{' '}
                <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
              </p>
            </section>
          </Container>
        </div>
      )}
    </>
  );
}
