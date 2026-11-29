import { Suspense } from "react";
import SiteShell from "@/components/layout/site-shell";
import { requireUser } from "@/lib/session";
import PageSkeleton from "@/components/layout/page-skeleton";

async function Guard({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <>{children}</>;
}

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <Suspense fallback={<PageSkeleton />}>
        <Guard>{children}</Guard>
      </Suspense>
    </SiteShell>
  );
}
