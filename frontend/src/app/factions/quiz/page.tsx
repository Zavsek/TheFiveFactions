import Link from "next/link";
import type { Metadata } from "next";
import { FactionsLogo } from "@/components/factions-logo";
import { FactionQuizForm } from "./faction-quiz-form";

export const metadata: Metadata = {
  title: "Preizkus za priporočilo ločine · The Five Factions",
  description:
    "Neobvezen vprašalnik z 10 vprašanji za priporočilo najprimernejše ločine.",
};

export default function FactionQuizPage() {
  return (
    <main className="retro-site min-h-screen">
      <div className="retro-window">
        <header className="retro-titlebar flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2 text-white no-underline">
            <FactionsLogo size={32} /> THE FIVE FACTIONS
          </Link>
          <nav aria-label="Glavni meni" className="flex flex-wrap gap-2">
            <Link href="/" className="retro-nav-link">Domov</Link>
            <Link href="/factions" className="retro-nav-link">Ločine</Link>
            <Link href="/factions/quiz" aria-current="page" className="retro-nav-link">Preizkus</Link>
            <Link href="/account" className="retro-nav-link">Nadzorna plošča</Link>
          </nav>
        </header>

        <section className="p-4 sm:p-6">
          <h1 className="border-b-2 border-double border-[#a68ac9] pb-3 text-3xl sm:text-4xl">
            Preizkus za priporočilo ločine
          </h1>
          <p className="mt-3 mb-5 text-sm leading-6 text-[#ded3ec]">
            Odgovori na 10 kratkih vprašanj o svojem značaju in željah ter preveri stopnjo ujemanja z vsako izmed petih ločin. Preizkus je povsem neobvezen — po koncu lahko vseeno prosto izbereš katero koli ločino ali več ločin.
          </p>

          <FactionQuizForm />
        </section>

        <footer className="border-t-2 border-double border-[#8e76ae] px-4 py-3 font-mono text-[11px] text-[#d5c8e8]">
          <Link href="/factions">← Nazaj na opis ločin</Link>
        </footer>
      </div>
    </main>
  );
}
