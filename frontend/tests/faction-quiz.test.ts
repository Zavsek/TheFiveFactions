import { describe, it, expect } from "vitest";
import {
  FACTIONS,
  FACTION_QUIZ_QUESTIONS,
  evaluateFactionQuiz,
  getMaxScorePerFaction,
  validateQuizAnswers,
} from "@/features/quiz/faction-quiz";

function buildAllAnswersForFaction(targetIndex: number): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const question of FACTION_QUIZ_QUESTIONS) {
    answers[question.id] = question.options[targetIndex].id;
  }
  return answers;
}

describe("Preizkus za priporočilo ločine (US-08)", () => {
  it("1. vsebuje natanko 10 vprašanj in po 5 možnosti za vseh 5 ločin", () => {
    expect(FACTION_QUIZ_QUESTIONS).toHaveLength(10);
    const questionIds = new Set(FACTION_QUIZ_QUESTIONS.map((q) => q.id));
    expect(questionIds.size).toBe(10);

    for (const question of FACTION_QUIZ_QUESTIONS) {
      expect(question.options).toHaveLength(5);
      const optionFactions = question.options.map((o) => o.faction);
      expect(new Set(optionFactions)).toEqual(new Set(FACTIONS));
    }
  });

  it("2. validateQuizAnswers zavrne prazen vprašalnik in sporoči 10 manjkajočih odgovorov", () => {
    const result = validateQuizAnswers({});
    expect(result.valid).toBe(false);
    expect(result.missingCount).toBe(10);
    expect(result.missingIds).toHaveLength(10);
    expect(result.message).toContain("10 od 10");
  });

  it("3. validateQuizAnswers zavrne delno izpolnjen vprašalnik in vrne točne manjkajoče ID-je", () => {
    const partialAnswers: Record<string, string> = {
      q1: FACTION_QUIZ_QUESTIONS[0].options[0].id,
      q2: FACTION_QUIZ_QUESTIONS[1].options[1].id,
    };
    const result = validateQuizAnswers(partialAnswers);
    expect(result.valid).toBe(false);
    expect(result.missingCount).toBe(8);
    expect(result.missingIds).not.toContain("q1");
    expect(result.missingIds).not.toContain("q2");
    expect(result.missingIds).toContain("q3");
  });

  it("4. validateQuizAnswers zavrne neveljavno izbiro možnosti", () => {
    const answers = buildAllAnswersForFaction(0);
    answers.q5 = "neveljavna_opcija";
    const result = validateQuizAnswers(answers);
    expect(result.valid).toBe(false);
    expect(result.missingCount).toBe(1);
    expect(result.missingIds).toEqual(["q5"]);
  });

  it("5. validateQuizAnswers potrdi popolno in veljavno izpolnjen vprašalnik", () => {
    const answers = buildAllAnswersForFaction(2);
    const result = validateQuizAnswers(answers);
    expect(result.valid).toBe(true);
    expect(result.missingCount).toBe(0);
    expect(result.missingIds).toEqual([]);
  });

  it("6. evaluateFactionQuiz vrne 100 % ujemanje za izključno eno ločino brez oznake Divergent", () => {
    const intellectIndex = FACTIONS.indexOf("Intellect");
    const answers = buildAllAnswersForFaction(intellectIndex);
    const evaluation = evaluateFactionQuiz(answers);

    expect(evaluation.isDivergentRecommendation).toBe(false);
    expect(evaluation.recommended).toEqual(["Intellect"]);
    expect(evaluation.matches[0]).toEqual({
      faction: "Intellect",
      score: getMaxScorePerFaction(),
      maxScore: getMaxScorePerFaction(),
      percentage: 100,
    });
  });

  it("7. evaluateFactionQuiz izračuna odstotke za vseh 5 ločin in jih razvrsti padajoče", () => {
    const answers: Record<string, string> = {};
    // 6x Altruism (0), 3x Harmony (3), 1x Verity (4)
    FACTION_QUIZ_QUESTIONS.forEach((question, index) => {
      const optionIndex = index < 6 ? 0 : index < 9 ? 3 : 4;
      answers[question.id] = question.options[optionIndex].id;
    });

    const evaluation = evaluateFactionQuiz(answers);
    expect(evaluation.matches).toHaveLength(5);
    expect(evaluation.matches[0].faction).toBe("Altruism");
    expect(evaluation.matches[0].percentage).toBe(60);
    expect(evaluation.matches[1].faction).toBe("Harmony");
    expect(evaluation.matches[1].percentage).toBe(30);
    expect(evaluation.matches[2].faction).toBe("Verity");
    expect(evaluation.matches[2].percentage).toBe(10);

    for (let i = 1; i < evaluation.matches.length; i++) {
      expect(evaluation.matches[i - 1].score).toBeGreaterThanOrEqual(
        evaluation.matches[i].score,
      );
    }
  });

  it("8. evaluateFactionQuiz pri izenačenju na vrhu priporoči več ločin in označi Divergent", () => {
    const answers: Record<string, string> = {};
    // 5x Grit (2), 5x Verity (4)
    FACTION_QUIZ_QUESTIONS.forEach((question, index) => {
      answers[question.id] = question.options[index < 5 ? 2 : 4].id;
    });

    const evaluation = evaluateFactionQuiz(answers);
    expect(evaluation.isDivergentRecommendation).toBe(true);
    expect(evaluation.recommended).toEqual(["Grit", "Verity"]);
  });

  it("9. evaluateFactionQuiz sproži napako ob poskusu vrednotenja nepopolnega vprašalnika", () => {
    expect(() => evaluateFactionQuiz({ q1: "q1_a" })).toThrow();
  });
});
