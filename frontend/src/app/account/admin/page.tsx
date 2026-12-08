import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { isUserAdministrator } from "@/lib/admin";
import { AuthLoading } from "@/app/auth-loading";
import { AccountNavigation } from "@/app/account/account-navigation";
import { AdminCatalogManager } from "./admin-catalog-manager";

export const metadata: Metadata = {
  title: "Upravljanje ločin in nalog · The Five Factions",
  robots: { index: false, follow: false },
};

async function AdminCatalogContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/login?status=required");

  const isAdmin = await isUserAdministrator(supabase, user.id);
  if (!isAdmin) {
    return (
      <main className="retro-site min-h-screen">
        <div className="retro-window p-3 sm:p-5">
          <AccountNavigation />
          <section role="alert" className="retro-panel mt-5 p-6">
            <h1 className="text-2xl text-[#ffd3e2]">Dostop zavrnjen</h1>
            <p className="mt-3 text-sm text-[#e1d8ed]">
              Upravljanje ločin in kataloga nalog je na voljo samo uporabnikom z vlogo Administrator.
            </p>
            <Link href="/account" className="retro-button mt-5 inline-flex">
              ← Nazaj na nadzorno ploščo
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const [{ data: factions, error: factionsError }, { data: tasks, error: tasksError }] =
    await Promise.all([
      supabase
        .from("factions")
        .select("id, name, description, is_active")
        .order("id", { ascending: true }),
      supabase
        .from("tasks")
        .select("id, faction_id, title, description, difficulty_level, estimated_minutes, is_active")
        .order("faction_id", { ascending: true })
        .order("difficulty_level", { ascending: true })
        .order("title", { ascending: true }),
    ]);

  return (
    <main className="retro-site min-h-screen">
      <div className="retro-window p-3 sm:p-5">
        <AccountNavigation active="admin" showAdmin />

        <section className="mt-5 space-y-5">
          <header className="border-b-2 border-double border-[#9279b2] pb-3">
            <p className="retro-label">Administracija</p>
            <h1 className="mt-1 text-3xl">Upravljanje ločin in nalog</h1>
            <p className="mt-2 text-sm text-[#d9cfe8]">
              Urejaj podatke obstoječih ločin ter ustvarjaj, posodabljaj ali deaktiviraj naloge v katalogu.
            </p>
          </header>

          {factionsError || tasksError ? (
            <p role="alert" className="border-2 border-[#c07d98] bg-[#3b2030] p-4 text-sm text-[#ffd3e2]">
              Podatkov o ločinah in nalogah trenutno ni mogoče naložiti.
            </p>
          ) : (
            <AdminCatalogManager factions={factions ?? []} tasks={tasks ?? []} />
          )}
        </section>
      </div>
    </main>
  );
}

export default function AdminCatalogPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <AdminCatalogContent />
    </Suspense>
  );
}
