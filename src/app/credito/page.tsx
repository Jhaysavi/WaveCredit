"use client";

import React, { useState } from "react";
import { Calculator, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CREDIT_OPPORTUNITIES } from "@/data/demoData";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { calculateCashFlowSummary, formatBRL, simulateLoanPrice } from "@/lib/finance";

export default function CreditPage() {
  const { transactions } = useWaveCredit();
  const summary = calculateCashFlowSummary(transactions);

  const [amount, setAmount] = useState(5000);
  const [monthlyRate, setMonthlyRate] = useState(1.65);
  const [months, setMonths] = useState(12);
  const [extraFees, setExtraFees] = useState(0);
  const [showImpact, setShowImpact] = useState(true);

  const sim = simulateLoanPrice({
    amount,
    monthlyRatePercent: monthlyRate,
    months,
    graceMonths: 0,
    extraFees,
  });

  const projectedBalanceAfterInstallment = summary.periodBalance - sim.monthlyInstallment;

  const badgeStyle = (status: string) => {
    switch (status) {
      case "compatible":
        return "bg-emerald-50 text-wave-teal border-emerald-200";
      case "potentially_compatible":
        return "bg-wave-lavender text-wave-deep border-wave-lilac";
      case "incompatible":
        return "bg-red-50 text-wave-danger border-red-200";
      default:
        return "bg-amber-50 text-wave-amber border-amber-200";
    }
  };

  const badgeLabel = (status: string) => {
    switch (status) {
      case "compatible":
        return "Compatível com critérios iniciais";
      case "potentially_compatible":
        return "Potencialmente compatível";
      case "incompatible":
        return "Não compatível";
      default:
        return "Informações insuficientes";
    }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary">
            Crédito e simulador
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Simule o impacto mensal no seu caixa e compare oportunidades de fontes públicas e instituições.
          </p>
        </div>

        {/* Simulador de crédito */}
        <section
          aria-label="Simulador de crédito"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-5"
        >
          <h2 className="font-display font-bold text-lg text-ink-primary flex items-center gap-2">
            <Calculator className="w-5 h-5 text-wave-violet" aria-hidden="true" />
            <span>Simulador de parcela e impacto no caixa</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="sim-amount" className="block text-xs font-semibold mb-1">
                Valor desejado (R$)
              </label>
              <input
                id="sim-amount"
                type="number"
                min={100}
                step={100}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
              />
            </div>

            <div>
              <label htmlFor="sim-rate" className="block text-xs font-semibold mb-1">
                Taxa mensal estimada (% a.m.)
              </label>
              <input
                id="sim-rate"
                type="number"
                min={0}
                max={20}
                step={0.05}
                value={monthlyRate}
                onChange={(e) => setMonthlyRate(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
              />
            </div>

            <div>
              <label htmlFor="sim-months" className="block text-xs font-semibold mb-1">
                Prazo (meses)
              </label>
              <input
                id="sim-months"
                type="number"
                min={1}
                max={120}
                value={months}
                onChange={(e) => setMonths(Math.max(1, Number(e.target.value)))}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
              />
            </div>

            <div>
              <label htmlFor="sim-fees" className="block text-xs font-semibold mb-1">
                Tarifas / custos adicionais (R$)
              </label>
              <input
                id="sim-fees"
                type="number"
                min={0}
                step={50}
                value={extraFees}
                onChange={(e) => setExtraFees(Math.max(0, Number(e.target.value)))}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-surface-canvas border border-subtle">
              <span className="text-xs text-ink-secondary">Parcela mensal estimada</span>
              <p className="font-display font-bold text-2xl text-wave-violet tabular-nums-finance mt-1">
                {formatBRL(sim.monthlyInstallment)}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-canvas border border-subtle">
              <span className="text-xs text-ink-secondary">Juros estimados no período</span>
              <p className="font-display font-bold text-2xl text-ink-primary tabular-nums-finance mt-1">
                {formatBRL(sim.totalInterest)}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-canvas border border-subtle">
              <span className="text-xs text-ink-secondary">Total estimado a pagar</span>
              <p className="font-display font-bold text-2xl text-ink-primary tabular-nums-finance mt-1">
                {formatBRL(sim.estimatedTotalCost)}
              </p>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowImpact((prev) => !prev)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-wave-violet text-white font-semibold text-sm hover:bg-wave-deep transition"
            >
              Como esse crédito afetaria meu negócio?
            </button>
          </div>

          {showImpact && (
            <div className="p-4 rounded-xl bg-wave-lavender/40 border border-wave-lilac space-y-2 text-sm">
              <p className="font-semibold text-wave-deep">
                Impacto estimado no saldo do período atual ({formatBRL(summary.periodBalance)}):
              </p>
              <p className="tabular-nums-finance">
                Com parcela estimada de <strong>{formatBRL(sim.monthlyInstallment)}</strong>, o saldo projetado ficaria em{" "}
                <strong
                  className={
                    projectedBalanceAfterInstallment >= 0 ? "text-wave-teal" : "text-wave-danger"
                  }
                >
                  {formatBRL(projectedBalanceAfterInstallment)}
                </strong>
                .
              </p>
              <p className="text-xs text-ink-secondary">
                Simulação educativa pelo Sistema Price. Não substitui o CET oficial nem garante aprovação ou condições definitivas da instituição financeira.
              </p>
            </div>
          )}
        </section>

        {/* Catálogo de oportunidades */}
        <section aria-label="Catálogo de oportunidades de crédito" className="space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-ink-primary">
              Catálogo de oportunidades
            </h2>
            <p className="text-xs text-ink-secondary">
              Compatibilidade indicativa com base nas informações cadastradas — não representa aprovação bancária.
            </p>
          </div>

          <div className="space-y-4">
            {CREDIT_OPPORTUNITIES.map((opp) => (
              <article
                key={opp.id}
                className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-base text-ink-primary">
                    {opp.name}
                  </h3>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border w-fit ${badgeStyle(
                      opp.compatibility
                    )}`}
                  >
                    {badgeLabel(opp.compatibility)}
                  </span>
                </div>

                <p className="text-xs text-ink-secondary">
                  <strong>Instituição / Programa:</strong> {opp.institution} ·{" "}
                  <strong>Público:</strong> {opp.audience}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-surface-canvas p-3 rounded-xl border border-subtle tabular-nums-finance">
                  <div>
                    <span className="text-ink-secondary block">Limites divulgados</span>
                    <strong>
                      {formatBRL(opp.minAmount)} a {formatBRL(opp.maxAmount)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-ink-secondary block">Taxa mensal informada</span>
                    <strong>
                      {opp.monthlyRateMin}% a {opp.monthlyRateMax}% a.m.
                    </strong>
                  </div>
                  <div>
                    <span className="text-ink-secondary block">Prazo máx. / Carência</span>
                    <strong>
                      Até {opp.termMonthsMax}m · Carência até {opp.gracePeriodMonths}m
                    </strong>
                  </div>
                </div>

                <p className="text-xs text-ink-secondary">
                  <strong>CET:</strong> {opp.cetInfo} · <strong>Atualização:</strong> {opp.sourceDate}
                </p>
                <p className="text-xs text-ink-primary">{opp.compatibilityReason}</p>

                <div className="pt-1">
                  <a
                    href={opp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-wave-violet hover:underline"
                  >
                    <span>Consultar canal oficial</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}