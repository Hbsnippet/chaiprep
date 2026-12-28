import { notFound } from 'next/navigation';
import { StageTest } from '@/components/stage-test';
import { STAGES } from '@/content/topics';
import { getLessons, lessonInfo } from '@/lib/course';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const dynamicParams = false;
export const generateStaticParams = () => STAGES.map(({ id }) => ({ stage: id }));

export async function generateMetadata({ params }: PageProps<'/test/[stage]'>) {
  const { stage: id } = await params;
  const stage = STAGES.find((s) => s.id === id);
  if (!stage) return {};
  const meta = pageMeta({
    title: `${stage.title}: quick test`,
    description: `Eight questions on this stage of the course. ${stage.text}`,
    path: paths.stageTest(stage.id),
  });
  return { ...meta, robots: { index: false } }; // nothing here for a search result
}

export default async function StageTestPage({ params }: PageProps<'/test/[stage]'>) {
  const { stage: id } = await params;
  const stage = STAGES.find((s) => s.id === id);
  if (!stage) notFound();
  const lessons = getLessons()
    .filter((l) => l.stage === id)
    .map((l) => ({ ...lessonInfo(l), quizzes: l.body.filter((b) => b.type === 'quiz') }));
  return <StageTest title={stage.title} lessons={lessons} />;
}
