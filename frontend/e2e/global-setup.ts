import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { E2E_ADMIN, E2E_MEMBER, type E2eUserCredentials } from "./helpers/auth";

const E2E_TASK_PREFIX = "E2E testna naloga";

function getAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY
  )?.trim();

  if (!url || !serviceKey) {
    throw new Error(
      "Za E2E teste manjkata NEXT_PUBLIC_SUPABASE_URL in SUPABASE_SERVICE_ROLE_KEY (ali SUPABASE_SECRET_KEY). Zaženi lokalni Supabase (`npx supabase start`) ali nastavi E2E okoljske spremenljivke.",
    );
  }

  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function buildUserMetadata(credentials: E2eUserCredentials) {
  return {
    username: credentials.username,
    display_name: credentials.username,
  };
}

async function ensureConfirmedUser(
  admin: SupabaseClient,
  credentials: E2eUserCredentials,
): Promise<string> {
  const { data: listData, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listError) {
    throw new Error(`Napaka pri branju uporabnikov: ${listError.message}`);
  }

  const existing = listData.users.find(
    (user) => user.email?.toLowerCase() === credentials.email.toLowerCase(),
  );
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      password: credentials.password,
      email_confirm: true,
      user_metadata: buildUserMetadata(credentials),
    });
    if (error) {
      throw new Error(
        `Napaka pri posodobitvi E2E uporabnika ${credentials.email}: ${error.message}`,
      );
    }
    return existing.id;
  }

  const { data: created, error } = await admin.auth.admin.createUser({
    email: credentials.email,
    password: credentials.password,
    email_confirm: true,
    user_metadata: buildUserMetadata(credentials),
  });
  if (error || !created.user) {
    throw new Error(
      `Napaka pri ustvarjanju E2E uporabnika ${credentials.email}: ${error?.message ?? "neznana napaka"}`,
    );
  }
  return created.user.id;
}

async function resetMemberState(
  admin: SupabaseClient,
  memberId: string,
): Promise<void> {
  const { data: assignments } = await admin
    .from("task_assignments")
    .select("id")
    .eq("user_id", memberId);

  const assignmentIds = (assignments ?? []).map((row) => row.id as string);
  if (assignmentIds.length > 0) {
    await admin.from("evidence").delete().in("assignment_id", assignmentIds);
  }

  await admin.from("task_assignments").delete().eq("user_id", memberId);
  await admin.from("user_factions").delete().eq("user_id", memberId);
  await admin
    .from("tasks")
    .delete()
    .ilike("title", `${E2E_TASK_PREFIX}%`);
}

async function ensureAdminRole(
  admin: SupabaseClient,
  adminUserId: string,
): Promise<void> {
  const { data: role, error: roleError } = await admin
    .from("roles")
    .select("id")
    .eq("name", "Administrator")
    .single();

  if (roleError || !role) {
    throw new Error(
      `Vloga Administrator ni najdena v bazi: ${roleError?.message ?? "manjkajoči podatki"}`,
    );
  }

  const { error: upsertError } = await admin.from("user_roles").upsert(
    {
      user_id: adminUserId,
      role_id: role.id,
    },
    { onConflict: "user_id,role_id" },
  );

  if (upsertError) {
    throw new Error(
      `Dodelitev vloge Administrator ni uspela: ${upsertError.message}`,
    );
  }
}

export default async function globalSetup(): Promise<void> {
  const admin = getAdminClient();
  const memberId = await ensureConfirmedUser(admin, E2E_MEMBER);
  const adminId = await ensureConfirmedUser(admin, E2E_ADMIN);
  await resetMemberState(admin, memberId);
  await ensureAdminRole(admin, adminId);
}
