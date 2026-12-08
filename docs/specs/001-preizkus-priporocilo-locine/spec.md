# Specifikacija 001: Preizkus za priporočilo ločine (`US-08`)

- **Povezana uporabniška zgodba:** `US-08` ([docs/05-uporabniske-zgodbe.md](../../05-uporabniske-zgodbe.md))
- **Vloga:** Obiskovalec ali prijavljen član ločine (`Member`)
- **Cilj:** Omogočiti neobvezen interaktivni preizkus o značaju in željah uporabnika, ki izračuna stopnjo ujemanja z vsemi petimi ločinami (**Altruism**, **Intellect**, **Grit**, **Harmony**, **Verity**) in priporoči najprimernejšo ločino (ali več ločin kot **Divergent**), pri čemer odločitev ostane popolnoma prosta.

## Funkcionalne zahteve

1. **Dostopnost kadar koli:** Neobvezen vprašalnik je dostopen na poti `/factions/quiz` prek glavnega menija (`/`, `/factions`) in navigacije prijavljenega člana (`/account`).
2. **Struktura vprašalnika:** Vprašalnik vsebuje natanko **10 vprašanj** v slovenščini, vsako s petimi možnostmi (po eno usmerjeno v posamezno izmed petih ločin).
3. **Povratna informacija pred oddajo:** Uporabniški vmesnik sproti prikazuje število odgovorjenih vprašanj (`Odgovorjeno: X / 10`) in jasno opozorilo pred oddajo, da je za izračun priporočila treba odgovoriti na vsa vprašanja. Ob poskusu oddaje nepopolnega vprašalnika se prikaže razumljivo opozorilo s številom manjkajočih odgovorov.
4. **Izračun in prikaz ujemanja:** Po oddaji vseh 10 odgovorov sistem izračuna točke in odstotek ujemanja (`0 %–100 %`) za **vseh pet ločin**, ločine razvrsti padajoče po ujemanju ter izpostavi priporočeno ločino (če je na prvem mestu izenačenih več ločin, priporoči vse izenačene z oznako **Divergent**).
5. **Svobodna izbira ločin:** Ob rezultatih sistem izrecno poudari, da je priporočilo zgolj informativno in da uporabnik prosto izbere katero koli ločino ali več ločin na strani za urejanje profila (`/account/profile`) oziroma ob registraciji (`/register`).

## Nefunkcionalne zahteve

- **Jezik in oblikovanje:** Celoten UI je v slovenščini in uporablja obstoječi retro stil iz `frontend/src/app/globals.css`.
- **Dostopnost:** Semantični `<fieldset>` in `<legend>` elementi za vprašanja, povezane oznake `<label>`, `role="alert"` za napake in `role="status"` + `aria-live="polite"` za rezultate.
- **Testirljivost:** Čista domenska logika in točkovanje sta ločena v `frontend/src/features/quiz/faction-quiz.ts` brez odvisnosti od Reacta ali baze podatkov.
- **Brez posega v produkcijsko shemo baze:** Ker katalog petih ločin že obstaja v `public.factions`, funkcionalnost ne spreminja SQL migracij.

## Sprejemni kriteriji (Acceptance Criteria)

- **AC1:** Uporabnik lahko kadar koli odpre neobvezen vprašalnik z 10 vprašanji na `/factions/quiz` ter pred oddajo jasno vidi napredek in zahtevo, da mora odgovoriti na vsa vprašanja.
- **AC2:** Na podlagi vseh 10 odgovorov sistem izračuna in prikaže rezultat ter odstotek ujemanja za vsako izmed petih ločin (vključno z več izenačenimi ločinami kot *Divergent*).
- **AC3:** Uporabniku je ne glede na rezultat omogočena prosta in samostojna izbira drugih ali več ločin (neposredni povezavi na `/account/profile` in `/register` ter ogled opisov na `/factions`).
