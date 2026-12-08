export type AdminActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

export type FactionUpdateValues = {
  factionId: number;
  name: string;
  description: string;
};

export type TaskUpsertValues = {
  taskId?: string;
  factionId: number;
  title: string;
  description: string;
  difficultyLevel: number;
  estimatedMinutes: number | null;
  isActive: boolean;
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return uuidPattern.test(value.trim());
}

export function parseOptionalMinutes(
  raw: string,
): { valid: true; value: number | null } | { valid: false; message: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      message: "Predvideni čas mora biti celo število med 1 in 1440 minutami.",
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 1440) {
    return {
      valid: false,
      message: "Predvideni čas mora biti celo število med 1 in 1440 minutami.",
    };
  }
  return { valid: true, value: parsed };
}

export function validateFactionUpdate(input: {
  factionId: number;
  name: string;
  description: string;
}): { valid: true; values: FactionUpdateValues } | { valid: false; message: string } {
  if (!Number.isSafeInteger(input.factionId) || input.factionId < 1 || input.factionId > 32767) {
    return { valid: false, message: "Izbrana ločina ni veljavna." };
  }

  const name = input.name.trim();
  if (name.length < 2 || name.length > 80) {
    return { valid: false, message: "Ime ločine mora imeti med 2 in 80 znakov." };
  }

  const description = input.description.trim();
  if (description.length < 10 || description.length > 1000) {
    return { valid: false, message: "Opis ločine mora imeti med 10 in 1000 znakov." };
  }

  return {
    valid: true,
    values: {
      factionId: input.factionId,
      name,
      description,
    },
  };
}

export function validateTaskInput(
  input: {
    taskId?: string;
    factionId: number;
    title: string;
    description: string;
    difficultyLevel: number;
    estimatedMinutes: number | null;
    isActive: boolean;
  },
  allowedFactionIds?: readonly number[],
): { valid: true; values: TaskUpsertValues } | { valid: false; message: string } {
  let normalizedTaskId: string | undefined;
  if (input.taskId !== undefined) {
    const trimmedId = input.taskId.trim();
    if (!isValidUuid(trimmedId)) {
      return { valid: false, message: "Izbrana naloga ni veljavna." };
    }
    normalizedTaskId = trimmedId;
  }

  if (!Number.isSafeInteger(input.factionId) || input.factionId < 1 || input.factionId > 32767) {
    return { valid: false, message: "Izberi veljavno ločino." };
  }

  if (allowedFactionIds && !allowedFactionIds.includes(input.factionId)) {
    return { valid: false, message: "Izbrana ločina ne obstaja." };
  }

  const title = input.title.trim();
  if (title.length < 1 || title.length > 160) {
    return { valid: false, message: "Naslov naloge mora imeti med 1 in 160 znakov." };
  }

  const description = input.description.trim();
  if (description.length < 1 || description.length > 2000) {
    return { valid: false, message: "Opis naloge mora imeti med 1 in 2000 znakov." };
  }

  if (!Number.isSafeInteger(input.difficultyLevel) || input.difficultyLevel < 1 || input.difficultyLevel > 10) {
    return { valid: false, message: "Težavnost naloge mora biti med 1 in 10." };
  }

  if (
    input.estimatedMinutes !== null &&
    (!Number.isSafeInteger(input.estimatedMinutes) ||
      input.estimatedMinutes < 1 ||
      input.estimatedMinutes > 1440)
  ) {
    return {
      valid: false,
      message: "Predvideni čas mora biti celo število med 1 in 1440 minutami.",
    };
  }

  return {
    valid: true,
    values: {
      ...(normalizedTaskId !== undefined ? { taskId: normalizedTaskId } : {}),
      factionId: input.factionId,
      title,
      description,
      difficultyLevel: input.difficultyLevel,
      estimatedMinutes: input.estimatedMinutes,
      isActive: Boolean(input.isActive),
    },
  };
}

export function validateTaskToggleInput(
  taskId: string,
  nextActive: boolean,
): { valid: true; taskId: string; isActive: boolean } | { valid: false; message: string } {
  const trimmedId = taskId.trim();
  if (!isValidUuid(trimmedId)) {
    return { valid: false, message: "Izbrana naloga ni veljavna." };
  }
  if (typeof nextActive !== "boolean") {
    return { valid: false, message: "Ciljno stanje naloge ni veljavno." };
  }
  return { valid: true, taskId: trimmedId, isActive: nextActive };
}
