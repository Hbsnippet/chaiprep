import Link from 'next/link';
import { notFound } from 'next/navigation';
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
      <section className="band">
        <p className="back">
          <Link href={paths.datasets}>All datasets</Link>
        </p>
        <h1 className="sm">{d.name}</h1>
        <p className="lead">{d.about}</p>
        <p className="foot">
          {d.size}. {d.span}.
        </p>
      </section>
      <Playground db={id} tables={tablesFor(id)} start={d.start} runNow />
      {d.brief && (
        <section className="band">
          <div className="two">
            <div>
              <h2>{d.brief.title}</h2>
              <p>{d.brief.goal}</p>
              <ol className="plain">
                {d.brief.steps.map((s) => (
                  <li key={s}>
                    <Md>{s}</Md>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2>About this data</h2>
              <p>
                <Md>{d.changes!}</Md>
              </p>
              <p>
                {d.credit} <a href={d.link}>Source</a>. Licence:{' '}
                <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
