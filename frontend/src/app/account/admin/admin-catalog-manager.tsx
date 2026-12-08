"use client";

import { useActionState, useState } from "react";
import { FactionIcon } from "@/components/faction-icon";
import type { AdminActionState } from "@/features/admin/catalog-validation";
import {
  createTaskAction,
  toggleTaskActiveAction,
  updateFactionAction,
  updateTaskAction,
} from "./actions";

export type AdminFactionRow = {
  id: number;
  name: string;
  description: string;
  is_active: boolean;
};

export type AdminTaskRow = {
  id: string;
  faction_id: number;
  title: string;
  description: string;
  difficulty_level: number;
  estimated_minutes: number | null;
  is_active: boolean;
};

const initialState: AdminActionState = { status: "idle", message: "" };

function ActionFeedback({ state }: { state: AdminActionState }) {
  if (!state.message) return null;
  return (
    <p
      role={state.status === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`px-3 py-2 text-xs sm:text-sm ${
        state.status === "error"
          ? "border-2 border-[#c07d98] bg-[#3b2030] text-[#ffd3e2]"
          : "retro-paper"
      }`}
    >
      {state.message}
    </p>
  );
}

function FactionEditCard({ faction }: { faction: AdminFactionRow }) {
  const [state, formAction, isPending] = useActionState(updateFactionAction, initialState);

  return (
    <form action={formAction} className="retro-panel space-y-3 p-4">
      <input type="hidden" name="factionId" value={faction.id} />
      <div className="flex items-center gap-3 border-b border-dotted border-[#8974a8] pb-3">
        <FactionIcon name={faction.name} size={46} />
        <div>
          <p className="retro-label">Ločina #{faction.id}</p>
          <p className="font-serif text-lg font-bold">{faction.name}</p>
        </div>
      </div>

      <ActionFeedback state={state} />

      <div>
        <label htmlFor={`faction-name-${faction.id}`} className="mb-1 block font-mono text-xs font-bold">
          Ime ločine
        </label>
        <input
          id={`faction-name-${faction.id}`}
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={80}
          defaultValue={faction.name}
          className="retro-input"
        />
      </div>

      <div>
        <label htmlFor={`faction-desc-${faction.id}`} className="mb-1 block font-mono text-xs font-bold">
          Opis ločine
        </label>
        <textarea
          id={`faction-desc-${faction.id}`}
          name="description"
          required
          minLength={10}
          maxLength={1000}
          rows={3}
          defaultValue={faction.description}
          className="retro-input"
        />
      </div>

      <button type="submit" disabled={isPending} className="retro-button disabled:opacity-65">
        {isPending ? "Shranjujem …" : "Shrani ločino"}
      </button>
    </form>
  );
}

function TaskToggleButton({ task }: { task: AdminTaskRow }) {
  const [state, formAction, isPending] = useActionState(toggleTaskActiveAction, initialState);

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input type="hidden" name="taskId" value={task.id} />
        <input type="hidden" name="nextActive" value={task.is_active ? "false" : "true"} />
        <button type="submit" disabled={isPending} className="retro-nav-link disabled:opacity-65">
          {isPending
            ? "Posodabljam …"
            : task.is_active
              ? "Deaktiviraj nalogo"
              : "Aktiviraj nalogo"}
        </button>
      </form>
      <ActionFeedback state={state} />
    </div>
  );
}

function TaskEditCard({
  task,
  factions,
}: {
  task: AdminTaskRow;
  factions: AdminFactionRow[];
}) {
  const [state, formAction, isPending] = useActionState(updateTaskAction, initialState);
  const factionName = factions.find((f) => f.id === task.faction_id)?.name ?? "Ločina";

  return (
    <details className="group border-2 border-[#8974a8] bg-[#0e0b24]/85 open:border-[#e7ed86]">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 marker:hidden [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block font-serif text-base font-bold text-[#f0e9fa] sm:text-lg">
            {task.title}
          </span>
          <span className="mt-1 block font-mono text-[11px] text-[#c6b7d7]">
            {factionName} · Težavnost {task.difficulty_level}/10
            {task.estimated_minutes ? ` · ~${task.estimated_minutes} min` : ""}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span
            className={`border px-2 py-1 font-mono text-[10px] font-bold uppercase ${
              task.is_active
                ? "border-[#8db69c] bg-[#20352b] text-[#d1f0d8]"
                : "border-[#c07d98] bg-[#3b2030] text-[#ffd3e2]"
            }`}
          >
            {task.is_active ? "Aktivna" : "Neaktivna"}
          </span>
          <span aria-hidden="true" className="text-lg text-[#c9b9ff] transition-transform group-open:rotate-180">
            ⌄
          </span>
        </span>
      </summary>

      <div className="space-y-4 border-t border-dotted border-[#8974a8] p-4">
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="taskId" value={task.id} />
          <ActionFeedback state={state} />

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor={`task-faction-${task.id}`} className="mb-1 block font-mono text-xs font-bold">
                Ločina
              </label>
              <select
                id={`task-faction-${task.id}`}
                name="factionId"
                defaultValue={task.faction_id}
                className="retro-input"
              >
                {factions.map((faction) => (
                  <option key={faction.id} value={faction.id}>
                    {faction.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor={`task-diff-${task.id}`} className="mb-1 block font-mono text-xs font-bold">
                Težavnost (1–10)
              </label>
              <input
                id={`task-diff-${task.id}`}
                name="difficultyLevel"
                type="number"
                min={1}
                max={10}
                required
                defaultValue={task.difficulty_level}
                className="retro-input"
              />
            </div>

            <div>
              <label htmlFor={`task-min-${task.id}`} className="mb-1 block font-mono text-xs font-bold">
                Predvideni čas (min)
              </label>
              <input
                id={`task-min-${task.id}`}
                name="estimatedMinutes"
                type="number"
                min={1}
                max={1440}
                defaultValue={task.estimated_minutes ?? ""}
                placeholder="Neobvezno"
                className="retro-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor={`task-title-${task.id}`} className="mb-1 block font-mono text-xs font-bold">
              Naslov naloge
            </label>
            <input
              id={`task-title-${task.id}`}
              name="title"
              type="text"
              required
              maxLength={160}
              defaultValue={task.title}
              className="retro-input"
            />
          </div>

          <div>
            <label htmlFor={`task-desc-${task.id}`} className="mb-1 block font-mono text-xs font-bold">
              Opis naloge
            </label>
            <textarea
              id={`task-desc-${task.id}`}
              name="description"
              required
              maxLength={2000}
              rows={3}
              defaultValue={task.description}
              className="retro-input"
            />
          </div>

          <label className="flex items-center gap-2 font-mono text-xs">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={task.is_active}
              className="accent-[#e7ed86]"
            />
            <span>Naloga je aktivna za prihodnje tedenske dodelitve</span>
          </label>

          <button type="submit" disabled={isPending} className="retro-button disabled:opacity-65">
            {isPending ? "Shranjujem …" : "Posodobi nalogo"}
          </button>
        </form>

        <div className="border-t border-dotted border-[#7d6c91] pt-3">
          <TaskToggleButton task={task} />
        </div>
      </div>
    </details>
  );
}

export function AdminCatalogManager({
  factions,
  tasks,
}: {
  factions: AdminFactionRow[];
  tasks: AdminTaskRow[];
}) {
  const [createState, createAction, isCreating] = useActionState(createTaskAction, initialState);
  const [selectedFactionId, setSelectedFactionId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const filteredTasks = tasks.filter((task) => {
    if (selectedFactionId !== "all" && task.faction_id !== Number(selectedFactionId)) {
      return false;
    }
    if (statusFilter === "active" && !task.is_active) return false;
    if (statusFilter === "inactive" && task.is_active) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h2 className="border-b-2 border-double border-[#9279b2] pb-2 text-2xl">
          Urejanje ločin ({factions.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {factions.map((faction) => (
            <FactionEditCard key={faction.id} faction={faction} />
          ))}
        </div>
      </section>

      <section className="retro-panel space-y-4 p-4 sm:p-6">
        <h2 className="border-b-2 border-double border-[#9279b2] pb-2 text-2xl">
          Dodaj novo nalogo
        </h2>

        <ActionFeedback state={createState} />

        <form action={createAction} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="new-task-faction" className="mb-1 block font-mono text-xs font-bold">
                Ločina
              </label>
              <select
                id="new-task-faction"
                name="factionId"
                defaultValue={factions[0]?.id ?? 1}
                className="retro-input"
              >
                {factions.map((faction) => (
                  <option key={faction.id} value={faction.id}>
                    {faction.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="new-task-difficulty" className="mb-1 block font-mono text-xs font-bold">
                Težavnost (1–10)
              </label>
              <input
                id="new-task-difficulty"
                name="difficultyLevel"
                type="number"
                min={1}
                max={10}
                required
                defaultValue={1}
                className="retro-input"
              />
            </div>

            <div>
              <label htmlFor="new-task-minutes" className="mb-1 block font-mono text-xs font-bold">
                Predvideni čas (min)
              </label>
              <input
                id="new-task-minutes"
                name="estimatedMinutes"
                type="number"
                min={1}
                max={1440}
                placeholder="Neobvezno"
                className="retro-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="new-task-title" className="mb-1 block font-mono text-xs font-bold">
              Naslov naloge
            </label>
            <input
              id="new-task-title"
              name="title"
              type="text"
              required
              maxLength={160}
              placeholder="npr. Pomagaj sosedu ali sodelavcu brez pričakovanja nagrade"
              className="retro-input"
            />
          </div>

          <div>
            <label htmlFor="new-task-description" className="mb-1 block font-mono text-xs font-bold">
              Opis naloge
            </label>
            <textarea
              id="new-task-description"
              name="description"
              required
              maxLength={2000}
              rows={3}
              placeholder="Natančna navodila za izvedbo naloge …"
              className="retro-input"
            />
          </div>

          <label className="flex items-center gap-2 font-mono text-xs">
            <input type="checkbox" name="isActive" defaultChecked className="accent-[#e7ed86]" />
            <span>Aktiviraj nalogo takoj za prihodnje dodeljevanje</span>
          </label>

          <button type="submit" disabled={isCreating} className="retro-button disabled:opacity-65">
            {isCreating ? "Dodajam nalogo …" : "Ustvari nalogo"}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-double border-[#9279b2] pb-2">
          <div>
            <h2 className="text-2xl">
              Katalog nalog ({filteredTasks.length} / {tasks.length})
            </h2>
            <p className="mt-1 font-mono text-[11px] text-[#d3c4e5]">
              Deaktiviranje naloge prepreči prihodnje dodeljevanje, zgodovina že opravljenih nalog pa ostane ohranjena.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filtriraj po ločini"
              value={selectedFactionId}
              onChange={(event) => setSelectedFactionId(event.target.value)}
              className="retro-input w-auto"
            >
              <option value="all">Vse ločine</option>
              {factions.map((faction) => (
                <option key={faction.id} value={String(faction.id)}>
                  {faction.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filtriraj po statusu"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "all" | "active" | "inactive")
              }
              className="retro-input w-auto"
            >
              <option value="all">Vsi statusi</option>
              <option value="active">Samo aktivne</option>
              <option value="inactive">Samo neaktivne</option>
            </select>
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <p className="retro-panel p-4 text-sm text-[#d3c4e5]">
            Za izbrane filtre ni najdenih nalog.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskEditCard key={task.id} task={task} factions={factions} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
