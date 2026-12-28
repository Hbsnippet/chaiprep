import Link from 'next/link';
import { paths } from '@/lib/site';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <section className="band">
      <h1>That page does not exist</h1>
      <p>
        <Link className="btn" href={paths.problems}>
          Go to practice
        </Link>
      </p>
    </section>
  );
}
