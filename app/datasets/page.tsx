import Link from 'next/link';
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
      <section className="band top">
        <h1>Datasets</h1>
        <p className="lead">Explore freely, or follow a project brief you can talk about in interviews.</p>
      </section>
      <section className="band">
        <div className="two">
          {Object.entries(DATASETS).map(([id, d]) => (
            <div key={id} className="ds">
              <h2>{d.name}</h2>
              <p>{d.about}</p>
              <p className="foot">{d.size}</p>
              <Link className="btn line" href={paths.dataset(id)}>
                Open
              </Link>
            </div>
          ))}
          <div className="ds">
            <h2>Your own CSV</h2>
            <p>Download any dataset from Kaggle, open the CSV here and query it. The file never leaves your device.</p>
            <Link className="btn line" href={paths.ownCsv}>
              Open a file
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
