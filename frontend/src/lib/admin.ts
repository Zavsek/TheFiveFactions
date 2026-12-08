import type { createClient } from "@/lib/supabase/server";

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>;

/** Checks whether the authenticated user holds the Administrator role. */
export async function isUserAdministrator(
  supabase: ServerSupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "Administrator")
    .maybeSingle();

  if (roleError || !role) return false;

  const { data: assignment, error: assignmentError } = await supabase
    .from("user_roles")
    .select("role_id")
    .eq("user_id", userId)
    .eq("role_id", role.id)
    .maybeSingle();

  return !assignmentError && Boolean(assignment);
}
