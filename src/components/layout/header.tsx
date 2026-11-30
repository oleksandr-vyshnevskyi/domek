import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import Logo from "@/components/layout/logo";
import Nav from "@/components/layout/nav";
import { UserMenu } from "@/features/auth/user-menu";
import { CompactSearch } from "@/features/search/compact-search";

export default function Header({ dark = false }: { dark?: boolean }) {
  return (
    <header
      className={`sticky top-0 z-40 w-full ${
        dark ? "bg-dark text-white" : "border-b border-border bg-background/95 backdrop-blur"
      }`}
    >
      <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Logo dark={dark} />
        {!dark && (
          <Suspense fallback={null}>
            <CompactSearch />
          </Suspense>
        )}
        <div className="flex items-center gap-3 md:gap-7">
          <Nav compact={!dark} />
          <Link
            href="/search"
            aria-label="Szukaj noclegu"
            className={`flex size-10 items-center justify-center rounded-full md:hidden ${
              dark ? "text-white hover:bg-white/10 hover:text-white" : "hover:bg-subtle"
            }`}
          >
            <Search className="size-5" aria-hidden="true" />
          </Link>
          <Suspense fallback={<div className="size-10 rounded-full bg-muted" />}>
            <UserMenu dark={dark} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
