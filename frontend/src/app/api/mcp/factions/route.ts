import { NextResponse, type NextRequest } from "next/server";
import { verifyMcpApiKey } from "@/lib/mcp-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const auth = verifyMcpApiKey(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const includeInactive =
    request.nextUrl.searchParams.get("includeInactive") === "true";

  const supabase = createAdminClient();
  let query = supabase
    .from("factions")
    .select("id, name, description, is_active, created_at")
    .order("id", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data: factions, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "Ločin ni bilo mogoče prebrati." },
      { status: 500 },
    );
  }

  return NextResponse.json({ factions: factions ?? [] });
}
