# Specifikacija 002: Upravljanje ločin in nalog (`US-13`)

- **Povezana uporabniška zgodba:** `US-13` ([docs/05-uporabniske-zgodbe.md](../../05-uporabniske-zgodbe.md))
- **Vloga:** `Administrator`
- **Cilj:** Omogočiti administratorju pregled in urejanje podatkov ločin (ime, opis) ter ustvarjanje, urejanje, aktiviranje in deaktiviranje nalog v katalogu brez vpliva na zgodovino že opravljenih nalog.

## Funkcionalne zahteve

1. **Dostop izključno za administratorje:** Stran `/account/admin` in pripadajoče strežniške akcije so dostopne izključno prijavljenim uporabnikom z dodeljeno vlogo `Administrator` (v `public.user_roles`). Neprijavljeni uporabniki so preusmerjeni na `/login?status=required`; prijavljeni uporabniki brez vloge `Administrator` prejmejo obvestilo o zavrnjenem dostopu in nimajo možnosti spreminjanja podatkov (enako velja na ravni baze prek RLS).
2. **Urejanje ločin:** Administrator lahko na `/account/admin` pregleda vse ločine (tudi neaktivne) ter ureja njihovo ime (`2–80` znakov) in opis (`10–1000` znakov). Ob podvojenem imenu ločine sistem prikaže jasno slovensko napako.
3. **Ustvarjanje in urejanje nalog:** Administrator lahko ustvari novo nalogo ali uredi obstoječo z naslednjimi polji:
   - pripadajoča ločina (`faction_id`),
   - naslov (`1–160` znakov),
   - opis (`1–2000` znakov),
   - težavnostna stopnja (`1–10`),
   - neobvezni predvideni čas v minutah (`1–1440` ali prazno),
   - status aktivnosti (`is_active`).
4. **Mehko deaktiviranje in ohranjanje zgodovine:** Administrator lahko nalogo kadar koli aktivira ali deaktivira (`is_active = false`). Naloge se ne brišejo fizično, zato že dodeljene in opravljene naloge v `public.task_assignments` ostanejo v zgodovini uporabnikov nedotaknjene.

## Nefunkcionalne zahteve

- **Jezik in oblikovanje:** Uporabniški vmesnik in sporočila v slovenščini z uporabo retro razredov iz `frontend/src/app/globals.css`.
- **Testirljivost:** Vsa validacijska pravila za ločine in naloge so ločena v čisti modul `frontend/src/features/admin/catalog-validation.ts` brez odvisnosti od Reacta ali Supabase.
- **Brez novih migracij:** Shema in RLS politike za `public.factions` ter `public.tasks` že obstajajo v `supabase/migrations/20261109160000_initial_schema.sql`.

## Sprejemni kriteriji (Acceptance Criteria)

- **AC1:** Administrator lahko ureja ime in opis obstoječe ločine in vidi potrditev shranjene spremembe.
- **AC2:** Administrator lahko ustvari novo nalogo ter ureja njen naslov, opis, težavnost (`1–10`), predvideni čas in pripadajočo ločino.
- **AC3:** Administrator lahko nalogo poveže z obstoječo ločino ter jo aktivira ali deaktivira brez brisanja zgodovine opravljenih nalog.
- **AC4:** Uporabniki brez vloge `Administrator` ne morejo dostopati do administratorskega urejanja ločin ali nalog niti na ravni vmesnika niti prek strežniških akcij / RLS.
