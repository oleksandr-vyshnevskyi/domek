import type { Metadata } from "next";
import TextPage from "@/components/layout/text-page";

export const metadata: Metadata = { title: "Kontakt · Domek" };

const linkClass = "font-bold text-primary hover:underline";

export default function KontaktPage() {
  return (
    <TextPage
      title="Kontakt"
      intro="Domek stworzył Oleksandr Vyshnevskyi jako projekt portfolio. Chętnie porozmawiam o projekcie i współpracy."
      sections={[
        {
          title: "Gdzie mnie znaleźć",
          body: (
            <ul className="flex flex-col gap-2">
              <li>
                Strona:{" "}
                <a href="https://vyshnevsky.com" target="_blank" rel="noreferrer" className={linkClass}>
                  vyshnevsky.com
                </a>
              </li>
              <li>
                LinkedIn:{" "}
                <a
                  href="https://www.linkedin.com/in/oleksandr-vyshnevskyi-dev"
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  oleksandr-vyshnevskyi-dev
                </a>
              </li>
              <li>
                GitHub:{" "}
                <a
                  href="https://github.com/oleksandr-vyshnevskyi/domek"
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  kod źródłowy projektu
                </a>
              </li>
            </ul>
          ),
        },
      ]}
    />
  );
}
