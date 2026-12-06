"use client";

import React, { useState } from "react";
import Link from "next/link";
import { GraduationCap, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EDUCATION_TRACKS } from "@/data/demoData";
import { useWaveCredit } from "@/context/WaveCreditContext";

export default function EducationPage() {
  const { completedTracks, toggleTrackCompleted } = useWaveCredit();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary">
            Educação financeira
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Quatro trilhas práticas conectadas ao seu dia a dia, ao fluxo de caixa e ao crédito consciente.
          </p>
        </div>

        <div className="space-y-5">
          {EDUCATION_TRACKS.map((track) => {
            const isDone = completedTracks.includes(track.id);
            const chosen = selectedAnswers[track.id];
            const answered = typeof chosen === "number";
            const isCorrect = chosen === track.correctIndex;

            return (
              <article
                key={track.id}
                className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-wave-lavender text-wave-deep">
                        {track.code}
                      </span>
                      <span className="text-xs text-ink-secondary">{track.level}</span>
                    </div>
                    <h2 className="font-display font-bold text-xl text-ink-primary mt-1.5 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-wave-violet shrink-0" aria-hidden="true" />
                      <span>{track.title}</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
                      {track.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleTrackCompleted(track.id)}
                    aria-pressed={isDone}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 shrink-0 ${
                      isDone
                        ? "bg-emerald-50 text-wave-teal border-emerald-300"
                        : "bg-surface-canvas text-ink-primary border-subtle hover:bg-surface-subtle"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{isDone ? "Trilha concluída" : "Marcar concluída"}</span>
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-ink-primary">
                  <strong>Objetivo:</strong> {track.objective}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-surface-canvas border border-subtle">
                    <h3 className="font-semibold text-wave-deep mb-2">Conteúdos da trilha</h3>
                    <ul className="space-y-1 text-ink-secondary list-disc list-inside">
                      {track.lessons.map((l) => (
                        <li key={l}>{l}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-surface-canvas border border-subtle">
                    <h3 className="font-semibold text-wave-deep mb-2">Atividades práticas</h3>
                    <ul className="space-y-1 text-ink-secondary list-disc list-inside">
                      {track.practicalActivities.map((act) => (
                        <li key={act}>{act}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Teste de compreensão */}
                <div className="p-4 rounded-xl bg-wave-lavender/35 border border-wave-lilac/70 space-y-2.5">
                  <h3 className="font-semibold text-sm text-wave-deep">
                    Teste rápido de compreensão
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-ink-primary">
                    {track.quizQuestion}
                  </p>
                  <div className="space-y-2">
                    {track.quizOptions.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [track.id]: idx }))
                        }
                        className={`w-full text-left min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm border transition ${
                          chosen === idx
                            ? "bg-wave-violet text-white border-wave-violet font-semibold"
                            : "bg-surface-elevated text-ink-primary border-subtle hover:bg-surface-subtle"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  {answered && (
                    <p
                      className={`text-xs font-medium pt-1 ${
                        isCorrect ? "text-wave-teal" : "text-wave-amber"
                      }`}
                    >
                      {isCorrect ? "Boa! " : "Veja o ponto principal: "}
                      {track.quizExplanation}
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Link
                    href={track.linkedModuleHref}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-wave-lavender text-wave-deep font-semibold text-xs hover:bg-wave-lilac/40 transition flex items-center"
                  >
                    {track.linkedModuleLabel} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}