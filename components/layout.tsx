import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { jsonLd } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { cn } from '@/lib/utils';

/** The page width, with the same margins everywhere. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6', className)}>{children}</div>;
}

/** The top of an inner page. */
export function PageHeader({
  title,
  lead,
  back,
  above,
  children,
}: {
  title: string;
  lead?: ReactNode;
  back?: { href: string; text: string };
  /** Above the title, in place of the way back. */
  above?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div>
      <Container className="pt-8 pb-2 sm:pt-12">
        {back && <Crumbs back={back} here={title} />}
        {above}
        <h1 className="max-w-3xl text-3xl sm:text-4xl">{title}</h1>
        {lead && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{lead}</p>}
        {children && <div className="mt-6">{children}</div>}
      </Container>
    </div>
  );
}

export function Crumbs({ back, here }: { back: { href: string; text: string }; here: string }) {
  return (
    <Breadcrumb className="mb-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: back.text, item: SITE_URL + back.href },
            { '@type': 'ListItem', position: 2, name: here },
          ],
        })}
      />
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href={back.href}>{back.text}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{here}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
