"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Circle, Compass } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { useWaveCredit } from "@/context/WaveCreditContext";

export default function JourneyPage() {
  const { journeySteps, toggleJourneyStep } = useWaveCredit();
  const completedCount = journeySteps.filter((step) => step.completed).length;
  const progress = journeySteps.length
    ? Math.round((completedCount / journeySteps.length) * 100)
    : 0;
  const nextStep = journeySteps.find((step) => !step.completed);

  return (
    <AppShell>
      <div className="page-stack">
        <PageHeader
          eyebrow="PLANO DE PREPARAÇÃO"
          title="Sua jornada de crédito"
          description="Avance com clareza, organize suas informações e acompanhe cada etapa no seu ritmo."
          icon={Compass}
        />

        <section className="journey-hero" aria-label="Resumo da jornada">
          <div className="journey-hero-copy">
            <span className="journey-kicker">Seu progresso</span>
            <div className="journey-progress-line">
              <strong className="journey-progress-value">{progress}%</strong>
              <span>
                {completedCount} de {journeySteps.length} etapas concluídas
              </span>
            </div>
            <div
              className="journey-progress-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso da Jornada de Crédito"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
            <p>
              A jornada organiza sua preparação, mas não representa aprovação ou
              garantia de crédito.
            </p>
          </div>

          <div className="journey-next">
            {nextStep ? (
              <>
                <span className="journey-kicker">Próxima etapa sugerida</span>
                <h2>{nextStep.title}</h2>
                <p>{nextStep.description}</p>
                <Link href={nextStep.href} className="journey-next-link">
                  Continuar jornada <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                <span className="journey-kicker">Jornada completa</span>
                <h2>Você percorreu todas as etapas.</h2>
                <p>Continue mantendo seus registros atualizados.</p>
              </>
            )}
          </div>
        </section>

        <section className="journey-section" aria-label="Etapas da jornada">
          <div className="section-heading">
            <div>
              <span className="page-eyebrow">PASSO A PASSO</span>
              <h2 className="section-title">Etapas da sua jornada</h2>
            </div>
            <span className="section-count">{journeySteps.length} etapas</span>
          </div>

          <ol className="journey-steps">
            {journeySteps.map((step, index) => (
              <li
                key={step.id}
                className={`journey-step ${step.completed ? "is-complete" : ""}`}
              >
                <div className="journey-step-marker" aria-hidden="true">
                  {step.completed ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span>{String(index + 1).padStart(2, "0")}</span>
                  )}
                </div>
                <div className="journey-step-content">
                  <div className="journey-step-topline">
                    <span className="journey-step-label">ETAPA {index + 1}</span>
                    <span className="journey-step-status">
                      {step.completed ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Concluída
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                          Pendente
                        </>
                      )}
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  <p className="journey-step-reason">{step.whyWeAsk}</p>
                  <div className="journey-step-actions">
                    <Link href={step.href}>
                      Acessar etapa <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      aria-pressed={step.completed}
                      onClick={() => toggleJourneyStep(step.id)}
                    >
                      {step.completed ? "Desmarcar" : "Marcar concluída"}
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </AppShell>
  );
}
