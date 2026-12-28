import Link from 'next/link';
import { Container } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { paths } from '@/lib/site';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-3xl">That page does not exist</h1>
      <p className="mt-3 mb-8 text-muted-foreground">The address may be old or misspelled.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href={paths.lessons}>See the lessons</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href={paths.problems}>Solve problems</Link>
        </Button>
      </div>
    </Container>
  );
}
