"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

type Props = { error: unknown; retry: () => void };

export default function ErrorView({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
      <h1 className="text-[34px] leading-tight">Coś poszło nie tak</h1>
      <p className="text-muted-foreground">
        Nie udało się załadować tej strony. Spróbuj ponownie za chwilę.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={retry}>Spróbuj ponownie</Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Strona główna
        </Link>
      </div>
      {digest && <p className="text-xs text-muted-foreground">Kod błędu: {digest}</p>}
    </div>
  );
}