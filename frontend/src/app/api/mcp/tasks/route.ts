import { NextResponse, type NextRequest } from "next/server";
import { verifyMcpApiKey } from "@/lib/mcp-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  validateTaskInput,
  validateTaskToggleInput,
} from "@/features/admin/catalog-validation";

function parseOptionalIntParam(
  raw: string | null,
  min: number,
  max: number,
): number | null | "invalid" {
  if (raw === null || raw.trim() === "") return null;
  if (!/^\d+$/.test(raw.trim())) return "invalid";
  const parsed = Number(raw.trim());
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return "invalid";
  }
  return parsed;
}

export async function GET(request: NextRequest) {
  const auth = verifyMcpApiKey(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const params = request.nextUrl.searchParams;
  const factionId = parseOptionalIntParam(params.get("factionId"), 1, 32767);
  if (factionId === "invalid") {
    return NextResponse.json(
      { error: "Neveljaven parameter factionId." },
      { status: 400 },
    );
  }

  const difficulty = parseOptionalIntParam(params.get("difficulty"), 1, 10);
  if (difficulty === "invalid") {
    return NextResponse.json(
      { error: "Parameter difficulty mora biti celo število med 1 in 10." },
      { status: 400 },
    );
  }

  const limitParam = parseOptionalIntParam(params.get("limit"), 1, 100);
  if (limitParam === "invalid") {
    return NextResponse.json(
      { error: "Parameter limit mora biti celo število med 1 in 100." },
      { status: 400 },
    );
  }

  const limit = limitParam ?? 20;
  const includeInactive = params.get("includeInactive") === "true";

  const supabase = createAdminClient();
  let query = supabase
    .from("tasks")
    .select(
      "id, faction_id, title, description, difficulty_level, estimated_minutes, is_active, created_at",
    )
    .order("faction_id", { ascending: true })
    .order("difficulty_level", { ascending: true })
    .order("title", { ascending: true })
    .limit(limit);

  if (factionId !== null) query = query.eq("faction_id", factionId);
  if (difficulty !== null) query = query.eq("difficulty_level", difficulty);
  if (!includeInactive) query = query.eq("is_active", true);

  const [{ data: tasks, error: tasksError }, { data: factions, error: factionsError }] =
    await Promise.all([
      query,
      supabase.from("factions").select("id, name"),
    ]);

  if (tasksError || factionsError) {
    return NextResponse.json(
      { error: "Nalog ni bilo mogoče prebrati." },
      { status: 500 },
    );
  }

  const factionNameById = new Map(
    (factions ?? []).map((faction) => [faction.id, faction.name]),
  );
  const enriched = (tasks ?? []).map((task) => ({
    ...task,
    faction_name: factionNameById.get(task.faction_id) ?? "Neznana ločina",
  }));

  return NextResponse.json({ count: enriched.length, tasks: enriched });
}

export async function POST(request: NextRequest) {
  const auth = verifyMcpApiKey(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Telo zahtevka mora biti JSON objekt." },
        { status: 400 },
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Neveljavna JSON vsebina." },
      { status: 400 },
    );
  }

  const supabase = createAdminClient();
  const { data: factions, error: factionsError } = await supabase
    .from("factions")
    .select("id");
  if (factionsError || !factions) {
    return NextResponse.json(
      { error: "Seznama ločin ni bilo mogoče preveriti." },
      { status: 500 },
    );
  }

  const estimatedRaw = body.estimatedMinutes;
  const estimatedMinutes =
    estimatedRaw === undefined || estimatedRaw === null
      ? null
      : Number(estimatedRaw);

  const validation = validateTaskInput(
    {
      factionId: Number(body.factionId),
      title: typeof body.title === "string" ? body.title : "",
      description: typeof body.description === "string" ? body.description : "",
      difficultyLevel: Number(body.difficultyLevel),
      estimatedMinutes,
      isActive: body.isActive === undefined ? true : Boolean(body.isActive),
    },
    factions.map((faction) => faction.id),
  );

  if (!validation.valid) {
    return NextResponse.json({ error: validation.message }, { status: 400 });
  }

  const { data: created, error: insertError } = await supabase
    .from("tasks")
    .insert({
      faction_id: validation.values.factionId,
      title: validation.values.title,
      description: validation.values.description,
      difficulty_level: validation.values.difficultyLevel,
      estimated_minutes: validation.values.estimatedMinutes,
      is_active: validation.values.isActive,
    })
    .select(
      "id, faction_id, title, description, difficulty_level, estimated_minutes, is_active, created_at",
    )
    .single();

  if (insertError || !created) {
    return NextResponse.json(
      { error: "Naloge ni bilo mogoče ustvariti." },
      { status: 500 },
    );
  }

  return NextResponse.json({ task: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const auth = verifyMcpApiKey(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Telo zahtevka mora biti JSON objekt." },
        { status: 400 },
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Neveljavna JSON vsebina." },
      { status: 400 },
    );
  }

  if (typeof body.taskId !== "string" || typeof body.isActive !== "boolean") {
    return NextResponse.json(
      { error: "Polji taskId (UUID) in isActive (boolean) sta obvezni." },
      { status: 400 },
    );
  }

  const validation = validateTaskToggleInput(body.taskId, body.isActive);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.message }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: updated, error } = await supabase
    .from("tasks")
    .update({ is_active: validation.isActive })
    .eq("id", validation.taskId)
    .select(
      "id, faction_id, title, description, difficulty_level, estimated_minutes, is_active, created_at",
    )
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Stanja naloge ni bilo mogoče posodobiti." },
      { status: 500 },
    );
  }
  if (!updated) {
    return NextResponse.json(
      { error: "Naloga s tem ID-jem ne obstaja." },
      { status: 404 },
    );
  }

  return NextResponse.json({ task: updated });
}
