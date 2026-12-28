import { MockRound } from '@/components/mock-round';
import { INTERVIEW } from '@/content/interview';
import { QUESTIONS } from '@/content/questions';
import { pageMeta } from '@/lib/seo';
import { paths } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Mock SQL interview',
  description:
    'A 40-minute mock interview for data analysts and business analysts: three SQL questions and two spoken ones, against the clock and without hints.',
  path: paths.mock,
});

export default function MockPage() {
  return <MockRound questions={QUESTIONS} spoken={INTERVIEW} />;
}
