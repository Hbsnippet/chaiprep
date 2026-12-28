import Link from 'next/link';
import { LessonsDone, StageList, StartButton } from '@/components/course';
import { SqlTypePicker } from '@/components/sql-type-picker';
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
      <section className="band top">
        <h1>Learn SQL from zero to advanced</h1>
        <p className="lead">
          {course.length} short lessons in five stages. Run real queries as you read, and check yourself as you go.
        </p>
        <div className="start">
          <SqlTypePicker />
          <p className="acts">
            <StartButton lessons={course} />
            <Link className="btn line" href={paths.sqlTypes}>
              Compare SQL types
            </Link>
          </p>
          <LessonsDone lessons={course} />
        </div>
      </section>
      <section className="band sheet">
        <StageList stages={STAGES} lessons={getLessons().map(lessonInfo)} />
      </section>
    </>
  );
}
