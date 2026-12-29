import { Container, PageHeader } from '@/components/layout';
import { ListCards } from '@/components/practice-lists';
import { LISTS } from '@/content/practice-lists';
import { LIST_CARDS } from '@/lib/practice-lists';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'SQL and business analyst interview question lists',
  description: `Short lists that tell you what to practise and in which order: ${LISTS.map((l) => l.title).join(', ')}. Free, no login needed.`,
  path: paths.lists,
});

export default function ListsPage() {
  return (
    <>
      <PageHeader
        title="Practice lists"
        lead="Not sure where to begin? Pick a list and follow it from top to bottom."
      />
      <Container className="py-8">
        <h2 className="sr-only">All lists</h2>
        <ListCards lists={LIST_CARDS} />
      </Container>
    </>
  );
}
