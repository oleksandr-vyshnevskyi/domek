import type { Metadata } from "next";
import TextPage from "@/components/layout/text-page";

export const metadata: Metadata = { title: "Prywatność" };

export default function PrywatnoscPage() {
  return (
    <TextPage
      title="Prywatność"
      intro="Zbieramy tylko te dane, które są potrzebne, żeby serwis działał."
      sections={[
        {
          title: "Jakie dane przechowujemy",
          body: (
            <p>
              Imię, adres e-mail i zdjęcie profilowe (przy logowaniu przez Google), a także Twoje rezerwacje i
              ogłoszenia. Hasła przechowujemy wyłącznie w postaci zahashowanej, więc nikt nie może ich
              odczytać.
            </p>
          ),
        },
        {
          title: "Kto widzi Twoje dane",
          body: (
            <p>
              Gospodarz widzi tylko Twoje imię, daty pobytu, liczbę gości i wiadomość do rezerwacji. Nie
              udostępniamy danych osobom trzecim.
            </p>
          ),
        },
        {
          title: "Pliki cookie",
          body: <p>Używamy jedynie niezbędnego pliku cookie sesji, który utrzymuje Cię zalogowanym.</p>,
        },
        {
          title: "Usunięcie konta",
          body: <p>Napisz do nas przez stronę kontaktu, a usuniemy Twoje konto i dane.</p>,
        },
      ]}
    />
  );
}
