import { describe, it, expect } from "vitest";
import {
  parseOptionalMinutes,
  validateFactionUpdate,
  validateTaskInput,
  validateTaskToggleInput,
} from "@/features/admin/catalog-validation";

const sampleTaskUuid = "11111111-2222-4333-8444-555555555555";

describe("Administratorska validacija ločin in nalog (US-13)", () => {
  it("1. validateFactionUpdate zavrne neveljaven ID ločine", () => {
    const result = validateFactionUpdate({
      factionId: 0,
      name: "Altruism",
      description: "Opis ločine z dovolj znaki za preverbo.",
    });
    expect(result.valid).toBe(false);
  });

  it("2. validateFactionUpdate zavrne prekratko ime ali prekratek opis ločine", () => {
    const badName = validateFactionUpdate({
      factionId: 1,
      name: "A",
      description: "Opis ločine z dovolj znaki za preverbo.",
    });
    expect(badName.valid).toBe(false);

    const badDesc = validateFactionUpdate({
      factionId: 1,
      name: "Altruism",
      description: "Kratek",
    });
    expect(badDesc.valid).toBe(false);
  });

  it("3. validateFactionUpdate očisti presledke in potrdi veljavne podatke ločine", () => {
    const result = validateFactionUpdate({
      factionId: 2,
      name: "  Intellect  ",
      description: "  Razvijanje radovednosti, znanja in kritičnega mišljenja.  ",
    });
    expect(result).toEqual({
      valid: true,
      values: {
        factionId: 2,
        name: "Intellect",
        description: "Razvijanje radovednosti, znanja in kritičnega mišljenja.",
      },
    });
  });

  it("4. parseOptionalMinutes vrne null za prazen vnos", () => {
    expect(parseOptionalMinutes("")).toEqual({ valid: true, value: null });
    expect(parseOptionalMinutes("   ")).toEqual({ valid: true, value: null });
  });

  it("5. parseOptionalMinutes sprejme veljavno število minut (1–1440) in zavrne neveljavno", () => {
    expect(parseOptionalMinutes("45")).toEqual({ valid: true, value: 45 });
    expect(parseOptionalMinutes("0").valid).toBe(false);
    expect(parseOptionalMinutes("1441").valid).toBe(false);
    expect(parseOptionalMinutes("abc").valid).toBe(false);
  });

  it("6. validateTaskInput zavrne težavnost izven razpona 1–10", () => {
    const low = validateTaskInput({
      factionId: 1,
      title: "Naslov naloge",
      description: "Opis naloge za člana.",
      difficultyLevel: 0,
      estimatedMinutes: 30,
      isActive: true,
    });
    expect(low.valid).toBe(false);

    const high = validateTaskInput({
      factionId: 1,
      title: "Naslov naloge",
      description: "Opis naloge za člana.",
      difficultyLevel: 11,
      estimatedMinutes: 30,
      isActive: true,
    });
    expect(high.valid).toBe(false);
  });

  it("7. validateTaskInput zavrne neobstoječo ločino, če je podan seznam dovoljenih", () => {
    const result = validateTaskInput(
      {
        factionId: 99,
        title: "Naslov naloge",
        description: "Opis naloge za člana.",
        difficultyLevel: 3,
        estimatedMinutes: null,
        isActive: true,
      },
      [1, 2, 3, 4, 5],
    );
    expect(result.valid).toBe(false);
  });

  it("8. validateTaskInput zavrne prazen naslov ali opis naloge", () => {
    const emptyTitle = validateTaskInput({
      factionId: 1,
      title: "   ",
      description: "Opis naloge",
      difficultyLevel: 2,
      estimatedMinutes: null,
      isActive: true,
    });
    expect(emptyTitle.valid).toBe(false);

    const emptyDesc = validateTaskInput({
      factionId: 1,
      title: "Naloga",
      description: "  ",
      difficultyLevel: 2,
      estimatedMinutes: null,
      isActive: true,
    });
    expect(emptyDesc.valid).toBe(false);
  });

  it("9. validateTaskInput preveri veljavnost UUID ob posodobitvi obstoječe naloge", () => {
    const badId = validateTaskInput({
      taskId: "ni-uuid",
      factionId: 1,
      title: "Naloga",
      description: "Opis",
      difficultyLevel: 5,
      estimatedMinutes: 20,
      isActive: false,
    });
    expect(badId.valid).toBe(false);
  });

  it("10. validateTaskInput sprejme veljavno nalogo in očisti besedilo", () => {
    const result = validateTaskInput(
      {
        taskId: ` ${sampleTaskUuid} `,
        factionId: 3,
        title: "  Jutranji tek 5 km  ",
        description: "  Opravi 5 km teka z vzdrževanjem enakomernega tempa.  ",
        difficultyLevel: 4,
        estimatedMinutes: 40,
        isActive: true,
      },
      [1, 2, 3, 4, 5],
    );
    expect(result).toEqual({
      valid: true,
      values: {
        taskId: sampleTaskUuid,
        factionId: 3,
        title: "Jutranji tek 5 km",
        description: "Opravi 5 km teka z vzdrževanjem enakomernega tempa.",
        difficultyLevel: 4,
        estimatedMinutes: 40,
        isActive: true,
      },
    });
  });

  it("11. validateTaskToggleInput preveri UUID za varno aktivacijo ali deaktivacijo naloge", () => {
    expect(validateTaskToggleInput("napacen-id", false).valid).toBe(false);
    expect(validateTaskToggleInput(sampleTaskUuid, false)).toEqual({
      valid: true,
      taskId: sampleTaskUuid,
      isActive: false,
    });
  });
});
