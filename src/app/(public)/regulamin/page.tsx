import type { Metadata } from "next";
import TextPage from "@/components/layout/text-page";

export const metadata: Metadata = { title: "Regulamin · Domek" };

export default function RegulaminPage() {
  return (
    <TextPage
      title="Regulamin"
      intro="Domek to projekt portfolio. Serwis pokazuje, jak działa platforma rezerwacji noclegów, ale nie zawiera prawdziwych ofert ani płatności."
      sections={[
        {
          title: "Konta i role",
          body: (
            <p>
              Każdy użytkownik może rezerwować noclegi. Po kliknięciu „Zostań gospodarzem” może też
              dodawać własne ogłoszenia i odpowiadać na prośby o rezerwację.
            </p>
          ),
        },
        {
          title: "Rezerwacje",
          body: (
            <>
              <p>
                Rezerwacja trafia do gospodarza ze statusem „Oczekuje na potwierdzenie”. Gospodarz może ją
                potwierdzić albo odrzucić. Gość może anulować rezerwację do dnia przyjazdu.
              </p>
              <p>Serwis nie pobiera żadnych opłat. Ceny służą wyłącznie do demonstracji.</p>
            </>
          ),
        },
        {
          title: "Dane demonstracyjne",
          body: (
            <p>
              Ogłoszenia, gospodarze i rezerwacje są przykładowe. Dane mogą zostać w każdej chwili
              wyczyszczone i wgrane ponownie.
            </p>
          ),
        },
      ]}
    />
  );
}
