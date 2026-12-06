"use client";

import "./globals.css";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pl">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-3xl font-bold">Coś poszło nie tak</h1>
        <p>Strona chwilowo nie działa. Spróbuj ponownie za chwilę.</p>
        <button
          type="button"
          onClick={retry}
          className="rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground"
        >
          Spróbuj ponownie
        </button>
      </body>
    </html>
  );
}
