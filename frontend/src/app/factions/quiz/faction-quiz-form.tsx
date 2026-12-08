"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FactionIcon } from "@/components/faction-icon";
import {
  FACTION_QUIZ_QUESTIONS,
  evaluateFactionQuiz,
  validateQuizAnswers,
  type QuizEvaluation,
} from "@/features/quiz/faction-quiz";

export function FactionQuizForm() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [evaluation, setEvaluation] = useState<QuizEvaluation | null>(null);

  const answeredCount = FACTION_QUIZ_QUESTIONS.filter((question) =>
    question.options.some((option) => option.id === answers[question.id]),
  ).length;

  function handleOptionChange(questionId: string, optionId: string) {
    setAnswers((previous) => ({ ...previous, [questionId]: optionId }));
    if (errorMessage) setErrorMessage("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateQuizAnswers(answers);
    if (!validation.valid) {
      setErrorMessage(validation.message ?? "Odgovori na vsa vprašanja.");
      setEvaluation(null);
      return;
    }

    setErrorMessage("");
    setEvaluation(evaluateFactionQuiz(answers));
  }

  function handleReset() {
    setAnswers({});
    setErrorMessage("");
    setEvaluation(null);
  }

  return (
    <div className="space-y-6">
      <div
        role="status"
        className="retro-paper flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs sm:text-sm"
      >
        <span className="font-mono font-bold">
          Odgovorjeno: {answeredCount} / {FACTION_QUIZ_QUESTIONS.length}
        </span>
        <span>
          Za izračun priporočila je treba odgovoriti na vsa vprašanja. Preizkus je neobvezen.
        </span>
      </div>

      {errorMessage && (
        <p
          role="alert"
          aria-live="polite"
          className="border-2 border-[#c07d98] bg-[#3b2030] px-4 py-3 text-sm text-[#ffd3e2]"
        >
          {errorMessage}
        </p>
      )}

      {evaluation && (
        <section
          role="status"
          aria-live="polite"
          className="retro-panel border-2 border-[#e7ed86] p-4 sm:p-6"
        >
          <p className="retro-label">Rezultat preizkusa</p>
          <h2 className="mt-2 text-2xl">
            {evaluation.isDivergentRecommendation
              ? `Priporočilo: Divergent (${evaluation.recommended.join(" + ")})`
              : `Priporočena ločina: ${evaluation.recommended[0]}`}
          </h2>

          <div className="mt-4 flex flex-wrap gap-4">
            {evaluation.recommended.map((faction) => (
              <div
                key={faction}
                className="retro-paper flex items-center gap-3 px-3 py-2"
              >
                <FactionIcon name={faction} size={48} />
                <span className="font-serif text-lg font-bold">{faction}</span>
              </div>
            ))}
          </div>

          <h3 className="mt-6 font-mono text-xs font-bold uppercase text-[#e7ed86]">
            Ujemanje po posamezni ločini
          </h3>
          <ul className="mt-3 space-y-3">
            {evaluation.matches.map((match) => (
              <li
                key={match.faction}
                className="border border-[#8974a8] bg-[#0e0b24]/85 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-sm font-bold text-[#f0e9fa]">
                    <FactionIcon name={match.faction} size={30} />
                    {match.faction}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#e7ed86]">
                    {match.percentage} % ({match.score}/{match.maxScore})
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full border border-[#6e5a8c] bg-[#161128]">
                  <div
                    className="h-full bg-[#c6a6f2]"
                    style={{ width: `${match.percentage}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-5 border-l-2 border-[#e7ed86] pl-3 text-sm text-[#e1d8ed]">
            Rezultat preizkusa je zgolj priporočilo — v svojem profilu ali ob registraciji lahko prosto izbereš katero koli drugo ločino ali več ločin hkrati.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/account/profile" className="retro-button">
              Izberi ločine v profilu
            </Link>
            <Link href="/register" className="retro-button">
              Ustvari račun
            </Link>
            <Link href="/factions" className="retro-nav-link">
              Opisi ločin
            </Link>
            <button type="button" onClick={handleReset} className="retro-nav-link">
              Ponovi preizkus
            </button>
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {FACTION_QUIZ_QUESTIONS.map((question, index) => (
          <fieldset
            key={question.id}
            className="retro-panel p-4 sm:p-5"
          >
            <legend className="px-2 font-serif text-lg font-bold text-[#f0e9fa]">
              {index + 1}. {question.prompt}
            </legend>
            <div className="mt-3 space-y-2">
              {question.options.map((option) => {
                const checked = answers[question.id] === option.id;
                return (
                  <label
                    key={option.id}
                    htmlFor={option.id}
                    className={`flex cursor-pointer items-start gap-3 border p-3 text-sm transition-colors ${
                      checked
                        ? "border-[#e7ed86] bg-[#2a1f4b] text-white"
                        : "border-[#7d6c91] bg-[#100d25]/75 text-[#e1d8ed] hover:border-[#c6a6f2]"
                    }`}
                  >
                    <input
                      id={option.id}
                      name={question.id}
                      type="radio"
                      value={option.id}
                      checked={checked}
                      onChange={() => handleOptionChange(question.id, option.id)}
                      className="mt-1 accent-[#e7ed86]"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button type="submit" className="retro-button">
            Izračunaj priporočilo ločine
          </button>
          <button type="button" onClick={handleReset} className="retro-nav-link">
            Počisti odgovore
          </button>
        </div>
      </form>
    </div>
  );
}
