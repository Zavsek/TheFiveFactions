export const FACTIONS = [
  "Altruism",
  "Intellect",
  "Grit",
  "Harmony",
  "Verity",
] as const;

export type FactionName = (typeof FACTIONS)[number];

export type QuizOption = {
  id: string;
  label: string;
  faction: FactionName;
  weight: number;
};

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: readonly QuizOption[];
};

export type FactionMatchResult = {
  faction: FactionName;
  score: number;
  maxScore: number;
  percentage: number;
};

export type QuizValidationResult = {
  valid: boolean;
  missingCount: number;
  missingIds: string[];
  message?: string;
};

export type QuizEvaluation = {
  matches: FactionMatchResult[];
  recommended: FactionName[];
  isDivergentRecommendation: boolean;
};

const POINTS_PER_ANSWER = 2;

export const FACTION_QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt: "Kaj ti v prostem času prinese največ zadovoljstva?",
    options: [
      { id: "q1_a", label: "Pomoč prijatelju ali prostovoljstvo v skupnosti.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q1_i", label: "Branje, raziskovanje nove teme ali reševanje ugank.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q1_g", label: "Zahteven trening ali premagovanje osebnega strahu.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q1_h", label: "Miren sprehod v naravi in poglobljen pogovor brez konfliktov.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q1_v", label: "Iskrena debata, kjer vsi odkrito povedo svoje mnenje.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q2",
    prompt: "Ko se v skupini pojavi spor, kako najpogosteje ukrepaš?",
    options: [
      { id: "q2_a", label: "Najprej poskrbim za tistega, ki ga je spor najbolj prizadel.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q2_i", label: "Zberem dejstva in analiziram vzrok težave.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q2_g", label: "Prevzamem pobudo in odločno zaščitim skupino.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q2_h", label: "Posredujem med stranema in pomagam najti miren kompromis.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q2_v", label: "Brez olepševanja povem resnico, tudi če je neprijetna.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q3",
    prompt: "Katero vrlino želiš v prihodnjih tednih najbolj okrepiti?",
    options: [
      { id: "q3_a", label: "Nesebičnost in pozornost do potreb drugih.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q3_i", label: "Radovednost, kritično mišljenje in učenje novih veščin.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q3_g", label: "Vztrajnost, pogum in telesno ter duševno moč.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q3_h", label: "Notranji mir, prijaznost in odpuščanje.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q3_v", label: "Dosledno iskrenost in pravičnost v vseh situacijah.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q4",
    prompt: "Pred teboj je zahtevna tedenska naloga. Kaj te najbolj motivira?",
    options: [
      { id: "q4_a", label: "Da bo rezultat neposredno koristil nekomu drugemu.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q4_i", label: "Da se bom pri tem naučil_a nečesa povsem novega.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q4_g", label: "Da preizkusim svoje meje in ne odneham, ko postane težko.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q4_h", label: "Da bom ohranil_a ravnovesje in dober odnos do sebe ter okolice.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q4_v", label: "Da bo vse opravljeno pošteno, pregledno in brez izgovorov.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q5",
    prompt: "Katera misel ti je najbližja?",
    options: [
      { id: "q5_a", label: "Drugi pred menoj.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q5_i", label: "Znanje je ključ do razumevanja sveta.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q5_g", label: "Pogum ni odsotnost strahu, ampak dejanje kljub strahu.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q5_h", label: "Mir se začne s prijaznostjo in razumevanjem.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q5_v", label: "Resnica osvobaja in gradi zaupanje.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q6",
    prompt: "Kako najraje sprejemaš pomembne odločitve?",
    options: [
      { id: "q6_a", label: "Premislim, kako bo odločitev vplivala na bližnje in skupnost.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q6_i", label: "Naredim seznam prednosti, slabosti in preverim podatke.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q6_g", label: "Odločim se hitro in sprejmem tveganje.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q6_h", label: "Poslušam intuicijo in iščem rešitev, ki prinaša mir.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q6_v", label: "Preverim, kaj je objektivno najbolj pravično in resnično.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q7",
    prompt: "Česa bi si želel_a več v svojem vsakdanu?",
    options: [
      { id: "q7_a", label: "Priložnosti za majhna, prijazna dejanja pomoči.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q7_i", label: "Časa za poglobljeno učenje, branje in razmišljanje.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q7_g", label: "Discipline, športnih izzivov in premikanja meja.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q7_h", label: "Umirjenosti, hvaležnosti in stika z naravo.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q7_v", label: "Odkritih odnosov brez sprenevedanja.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q8",
    prompt: "Kaj te pri drugih ljudeh najbolj zmoti?",
    options: [
      { id: "q8_a", label: "Sebičnost in brezbrižnost do stiske drugih.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q8_i", label: "Površnost in nepripravljenost preveriti dejstev.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q8_g", label: "Hitro obupanje ob prvi oviri.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q8_h", label: "Nepotrebna agresivnost in ustvarjanje napetosti.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q8_v", label: "Laži, prikrivanje in neiskrenost.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q9",
    prompt: "Kako reagiraš, ko narediš napako?",
    options: [
      { id: "q9_a", label: "Se opravičim in takoj vprašam, kako lahko popravim škodo drugim.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q9_i", label: "Analiziram, kje v procesu je prišlo do napake, da se je ne ponovi.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q9_g", label: "Stisnem zobe, se poberem in poskusim znova še bolj odločno.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q9_h", label: "Sprejmem jo z razumevanjem do sebe in umirjeno nadaljujem.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q9_v", label: "Jo brez izgovorov javno priznam takoj, ko jo opazim.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
  {
    id: "q10",
    prompt: "Kakšno vlogo najraje prevzameš v ekipi?",
    options: [
      { id: "q10_a", label: "Podpornik, ki skrbi, da nihče ne ostane zadaj.", faction: "Altruism", weight: POINTS_PER_ANSWER },
      { id: "q10_i", label: "Načrtovalec, ki pripravi strategijo in razišče rešitve.", faction: "Intellect", weight: POINTS_PER_ANSWER },
      { id: "q10_g", label: "Izvajalec najtežjih nalog, ko zmanjka energije.", faction: "Grit", weight: POINTS_PER_ANSWER },
      { id: "q10_h", label: "Povezovalec, ki ohranja dobro vzdušje in zaupanje.", faction: "Harmony", weight: POINTS_PER_ANSWER },
      { id: "q10_v", label: "Odkriti kritik, ki skrbi za poštenost in kakovost.", faction: "Verity", weight: POINTS_PER_ANSWER },
    ],
  },
] as const;

export function getMaxScorePerFaction(): number {
  return FACTION_QUIZ_QUESTIONS.reduce((sum, question) => {
    const questionMax = question.options.reduce(
      (maxWeight, option) => Math.max(maxWeight, option.weight),
      0,
    );
    return sum + questionMax;
  }, 0);
}

export function getUnansweredQuestionIds(answers: Record<string, string>): string[] {
  return FACTION_QUIZ_QUESTIONS.filter((question) => {
    const selectedOptionId = answers[question.id];
    return !question.options.some((option) => option.id === selectedOptionId);
  }).map((question) => question.id);
}

export function validateQuizAnswers(answers: Record<string, string>): QuizValidationResult {
  const missingIds = getUnansweredQuestionIds(answers);
  if (missingIds.length === 0) {
    return { valid: true, missingCount: 0, missingIds: [] };
  }

  return {
    valid: false,
    missingCount: missingIds.length,
    missingIds,
    message: `Za izračun priporočila moraš odgovoriti na vsa vprašanja (manjka še ${missingIds.length} od ${FACTION_QUIZ_QUESTIONS.length}).`,
  };
}

export function evaluateFactionQuiz(answers: Record<string, string>): QuizEvaluation {
  const validation = validateQuizAnswers(answers);
  if (!validation.valid) {
    throw new Error(validation.message ?? "Vprašalnik ni popoln.");
  }

  const scores = new Map<FactionName, number>(FACTIONS.map((faction) => [faction, 0]));
  for (const question of FACTION_QUIZ_QUESTIONS) {
    const selectedOption = question.options.find(
      (option) => option.id === answers[question.id],
    );
    if (selectedOption) {
      scores.set(
        selectedOption.faction,
        (scores.get(selectedOption.faction) ?? 0) + selectedOption.weight,
      );
    }
  }

  const maxScore = getMaxScorePerFaction();
  const matches: FactionMatchResult[] = FACTIONS.map((faction) => {
    const score = scores.get(faction) ?? 0;
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    return { faction, score, maxScore, percentage };
  }).sort((a, b) => b.score - a.score);

  const topScore = matches[0]?.score ?? 0;
  const recommended = matches
    .filter((match) => match.score === topScore)
    .map((match) => match.faction);

  return {
    matches,
    recommended,
    isDivergentRecommendation: recommended.length > 1,
  };
}
