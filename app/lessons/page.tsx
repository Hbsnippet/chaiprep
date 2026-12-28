import Link from 'next/link';
import { LessonsDone, StageList, StartButton } from '@/components/course';
import { Container, PageHeader } from '@/components/layout';
import { SqlTypePicker } from '@/components/sql-type-picker';
import { Button } from '@/components/ui/button';
import { STAGES } from '@/content/topics';
import { getLessons, getSqlPath, lessonInfo } from '@/lib/course';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Learn SQL from zero to advanced',
  description:
    'A free SQL course in five stages, for SQLite, MySQL, PostgreSQL and SQL Server. Run real queries as you read, and check yourself as you go.',
  path: paths.lessons,
});

export default function LessonsPage() {
  const course = getSqlPath();
  return (
    <>
      <PageHeader
        title="Learn SQL from zero to advanced"
        lead={`${course.length} short lessons in five stages. Run real queries as you read, and check yourself as you go.`}
      >
        <LessonsDone lessons={course} className="mb-6" />
        <div className="mb-8 flex flex-wrap gap-3">
          <StartButton lessons={course} />
          <Button asChild size="lg" variant="outline">
            <Link href={paths.sqlTypes}>Compare SQL types</Link>
          </Button>
        </div>
        <SqlTypePicker />
      </PageHeader>
      <Container className="py-10">
        <StageList stages={STAGES} lessons={getLessons().map(lessonInfo)} />
      </Container>
    </>
  );
}
