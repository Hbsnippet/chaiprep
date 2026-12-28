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
  children,
}: {
  title: string;
  lead?: ReactNode;
  back?: { href: string; text: string };
  children?: ReactNode;
}) {
  return (
    <div className="border-b bg-muted">
      <Container className="py-10 sm:py-14">
        {back && <Crumbs back={back} here={title} />}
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
