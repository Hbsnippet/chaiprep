import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ReadOnlySql } from '@/components/editor';
import { Container, PageHeader } from '@/components/layout';
import { Rows } from '@/components/lists';
import { ListCards, ListStart } from '@/components/practice-lists';
import { Md } from '@/components/text';
import { Button } from '@/components/ui/button';
import { LISTS } from '@/content/practice-lists';
import { LIST_CARDS, listRows, toRow } from '@/lib/practice-lists';
import { rowHref } from '@/lib/rows';
import { jsonLd, pageMeta } from '@/lib/seo';
import { paths, SITE_URL } from '@/lib/site';
import type { ListGroup } from '@/lib/types';

const anchor = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const dynamicParams = false;
export const generateStaticParams = () => LISTS.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<'/lists/[id]'>) {
  const { id } = await params;
  const list = LISTS.find((l) => l.id === id);
  if (!list) return {};
  return pageMeta({ title: list.seoTitle, description: list.seoText, path: paths.list(id) });
}

export default async function ListPage({ params }: PageProps<'/lists/[id]'>) {
  const { id } = await params;
  const list = LISTS.find((l) => l.id === id);
  if (!list) notFound();
  const rows = listRows(list);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@type': 'ItemList',
          name: list.title,
          itemListElement: rows.map((r, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: r.title,
            url: SITE_URL + rowHref(r),
          })),
        })}
      />
      <PageHeader title={list.title} lead={list.lead} back={{ href: paths.lists, text: 'Practice lists' }}>
        <ListStart rows={rows} start={list.start} />
      </PageHeader>
      <Container className="py-8">
        <div className="grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="max-w-3xl min-w-0">
            <div className="space-y-3">
              {list.about.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
            {list.groups.map((group) => (
              <section key={group.title} id={anchor(group.title)} className="mt-10">
                <h2 className="text-xl">{group.title}</h2>
                <p className="mt-1.5 text-muted-foreground">
                  <Md>{group.text}</Md>
                </p>
                {group.mistake && <Mistake mistake={group.mistake} />}
                <Rows rows={group.items.map(toRow)} className="mt-4 overflow-hidden panel" />
                {group.link && (
                  <Button asChild variant="outline" className="mt-4">
                    <Link href={group.link.href}>{group.link.text}</Link>
                  </Button>
                )}
              </section>
            ))}
          </div>
          <nav aria-label="In this list" className="sticky top-24 self-start panel p-4 max-lg:hidden">
            <h2 className="mb-2 text-base">In this list</h2>
            <ul>
              {list.groups.map(({ title, items }) => (
                <li key={title}>
                  <a
                    href={'#' + anchor(title)}
                    className="-mx-2 flex justify-between gap-3 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    {title}
                    <span className="tabular-nums">{items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <section className="mt-14 max-w-3xl">
          <h2 className="mb-4 text-xl">Read next</h2>
          <Rows rows={list.more.map(toRow)} className="overflow-hidden panel" />
        </section>
        <section className="mt-14">
          <h2 className="mb-4 text-xl">Other lists</h2>
          <ListCards lists={LIST_CARDS.filter((l) => l.id !== id)} />
        </section>
      </Container>
    </>
  );
}

function Mistake({ mistake: { wrong, right, tip } }: { mistake: NonNullable<ListGroup['mistake']> }) {
  const gives = ({ rows, value }: typeof wrong) => (value === undefined ? `${rows} rows` : `the answer ${value}`);
  return (
    <div className="mt-4 space-y-3">
      <ReadOnlySql mark="wrong" title={`Wrong: gives ${gives(wrong)}`}>
        {wrong.sql}
      </ReadOnlySql>
      <ReadOnlySql mark="right" title={`Right: gives ${gives(right)}`}>
        {right.sql}
      </ReadOnlySql>
      <p>
        <Md>{tip}</Md>
      </p>
    </div>
  );
}
