"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isUserAdministrator } from "@/lib/admin";
import {
  parseOptionalMinutes,
  validateFactionUpdate,
  validateTaskInput,
  validateTaskToggleInput,
  type AdminActionState,
} from "@/features/admin/catalog-validation";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    return { supabase: null, user: null, errorMessage: "Seja je potekla. Prijavi se znova." };
  }

  const isAdmin = await isUserAdministrator(supabase, user.id);
  if (!isAdmin) {
    return {
      supabase: null,
      user: null,
      errorMessage: "Za upravljanje ločin in nalog so potrebne administratorske pravice.",
    };
  }

  return { supabase, user, errorMessage: null };
}

export async function updateFactionAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const validation = validateFactionUpdate({
    factionId: Number(formData.get("factionId")),
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  });

  if (!validation.valid) {
    return { status: "error", message: validation.message };
  }

  try {
    const auth = await requireAdmin();
    if (!auth.supabase) return { status: "error", message: auth.errorMessage };

    const { error } = await auth.supabase
      .from("factions")
      .update({
        name: validation.values.name,
        description: validation.values.description,
      })
      .eq("id", validation.values.factionId);

    if (error) {
      if (error.code === "23505") {
        return { status: "error", message: "Ločina s tem imenom že obstaja." };
      }
      return { status: "error", message: "Ločine ni bilo mogoče posodobiti." };
    }

    revalidatePath("/account/admin");
    revalidatePath("/factions");
    revalidatePath("/account");
    revalidatePath("/account/profile");
    return { status: "success", message: `Ločina ${validation.values.name} je posodobljena.` };
  } catch {
    return { status: "error", message: "Povezava trenutno ni na voljo. Poskusi znova." };
  }
}

export async function createTaskAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const minutesResult = parseOptionalMinutes(String(formData.get("estimatedMinutes") ?? ""));
  if (!minutesResult.valid) {
    return { status: "error", message: minutesResult.message };
  }

  try {
    const auth = await requireAdmin();
    if (!auth.supabase || !auth.user) return { status: "error", message: auth.errorMessage };

    const { data: factions, error: factionsError } = await auth.supabase
      .from("factions")
      .select("id");
    if (factionsError || !factions) {
      return { status: "error", message: "Seznama ločin ni bilo mogoče preveriti." };
    }

    const validation = validateTaskInput(
      {
        factionId: Number(formData.get("factionId")),
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        difficultyLevel: Number(formData.get("difficultyLevel")),
        estimatedMinutes: minutesResult.value,
        isActive: formData.get("isActive") === "on",
      },
      factions.map((faction) => faction.id),
    );
    if (!validation.valid) {
      return { status: "error", message: validation.message };
    }

    const { error } = await auth.supabase.from("tasks").insert({
      faction_id: validation.values.factionId,
      title: validation.values.title,
      description: validation.values.description,
      difficulty_level: validation.values.difficultyLevel,
      estimated_minutes: validation.values.estimatedMinutes,
      is_active: validation.values.isActive,
      created_by: auth.user.id,
    });

    if (error) {
      return { status: "error", message: "Naloge ni bilo mogoče ustvariti." };
    }

    revalidatePath("/account/admin");
    return { status: "success", message: `Naloga »${validation.values.title}« je ustvarjena.` };
  } catch {
    return { status: "error", message: "Povezava trenutno ni na voljo. Poskusi znova." };
  }
}

export async function updateTaskAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const minutesResult = parseOptionalMinutes(String(formData.get("estimatedMinutes") ?? ""));
  if (!minutesResult.valid) {
    return { status: "error", message: minutesResult.message };
  }

  try {
    const auth = await requireAdmin();
    if (!auth.supabase) return { status: "error", message: auth.errorMessage };

    const { data: factions, error: factionsError } = await auth.supabase
      .from("factions")
      .select("id");
    if (factionsError || !factions) {
      return { status: "error", message: "Seznama ločin ni bilo mogoče preveriti." };
    }

    const validation = validateTaskInput(
      {
        taskId: String(formData.get("taskId") ?? ""),
        factionId: Number(formData.get("factionId")),
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        difficultyLevel: Number(formData.get("difficultyLevel")),
        estimatedMinutes: minutesResult.value,
        isActive: formData.get("isActive") === "on",
      },
      factions.map((faction) => faction.id),
    );
    if (!validation.valid || !validation.values.taskId) {
      return {
        status: "error",
        message: validation.valid ? "Izbrana naloga ni veljavna." : validation.message,
      };
    }

    const { error } = await auth.supabase
      .from("tasks")
      .update({
        faction_id: validation.values.factionId,
        title: validation.values.title,
        description: validation.values.description,
        difficulty_level: validation.values.difficultyLevel,
        estimated_minutes: validation.values.estimatedMinutes,
        is_active: validation.values.isActive,
      })
      .eq("id", validation.values.taskId);

    if (error) {
      return { status: "error", message: "Naloge ni bilo mogoče posodobiti." };
    }

    revalidatePath("/account/admin");
    return { status: "success", message: `Naloga »${validation.values.title}« je posodobljena.` };
  } catch {
    return { status: "error", message: "Povezava trenutno ni na voljo. Poskusi znova." };
  }
}

export async function toggleTaskActiveAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const nextActive = String(formData.get("nextActive") ?? "") === "true";
  const validation = validateTaskToggleInput(
    String(formData.get("taskId") ?? ""),
    nextActive,
  );
  if (!validation.valid) {
    return { status: "error", message: validation.message };
  }

  try {
    const auth = await requireAdmin();
    if (!auth.supabase) return { status: "error", message: auth.errorMessage };

    const { error } = await auth.supabase
      .from("tasks")
      .update({ is_active: validation.isActive })
      .eq("id", validation.taskId);

    if (error) {
      return { status: "error", message: "Stanja naloge ni bilo mogoče spremeniti." };
    }

    revalidatePath("/account/admin");
    return {
      status: "success",
      message: validation.isActive
        ? "Naloga je aktivirana za prihodnje dodeljevanje."
        : "Naloga je deaktivirana; zgodovina že opravljenih nalog je ohranjena.",
    };
  } catch {
    return { status: "error", message: "Povezava trenutno ni na voljo. Poskusi znova." };
  }
}
