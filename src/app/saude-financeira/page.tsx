"use client";

import React, { useState } from "react";
import { Activity, Info } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { calculateCashFlowSummary, formatBRL } from "@/lib/finance";

export default function FinancialHealthPage() {
  const { transactions } = useWaveCredit();
  const summary = calculateCashFlowSummary(transactions);

  // Premissa configurável de projeção (dado estimado)
  const [growthPercent, setGrowthPercent] = useState(5);

  const hasEnoughData = summary.transactionCount >= 3;
  const projectedNextIncome = summary.totalIncome * (1 + growthPercent / 100);
  const projectedNextExpense = summary.totalExpense;
  const projectedNextBalance = projectedNextIncome - projectedNextExpense;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary">
            Saúde financeira e previsões
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Diagnóstico de receitas, custos fixos e variáveis e projeções com premissas transparentes.
          </p>
        </div>

        {/* Diagnóstico */}
        <section aria-label="Diagnóstico financeiro" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4">
            <span className="text-xs font-semibold text-ink-secondary">CUSTOS FIXOS ESTIMADOS</span>
            <p className="mt-1.5 font-display font-bold text-xl text-ink-primary tabular-nums-finance">
              {formatBRL(summary.fixedCosts)}
            </p>
            <p className="text-xs text-ink-secondary mt-1">
              Contas fixas e impostos registrados no negócio
            </p>
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4">
            <span className="text-xs font-semibold text-ink-secondary">CUSTOS VARIÁVEIS</span>
            <p className="mt-1.5 font-display font-bold text-xl text-ink-primary tabular-nums-finance">
              {formatBRL(summary.variableCosts)}
            </p>
            <p className="text-xs text-ink-secondary mt-1">
              Mercadorias, fornecedores, transporte e outros gastos
            </p>
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4">
            <span className="text-xs font-semibold text-ink-secondary">MARGEM OPERACIONAL DO PERÍODO</span>
            <p
              className={`mt-1.5 font-display font-bold text-xl tabular-nums-finance ${
                summary.periodBalance >= 0 ? "text-wave-teal" : "text-wave-danger"
              }`}
            >
              {formatBRL(summary.periodBalance)}
            </p>
            <p className="text-xs text-ink-secondary mt-1">
              Base para avaliar capacidade de pagamento
            </p>
          </div>
        </section>

        {/* Projeção com premissas e limitação explícita */}
        <section
          aria-label="Projeção de caixa"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-wave-violet" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg text-ink-primary">
              Projeção do próximo ciclo (dado estimado)
            </h2>
          </div>

          {!hasEnoughData ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-ink-primary flex items-start gap-2.5">
              <Info className="w-5 h-5 text-wave-amber shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Histórico ainda limitado para projeção</p>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Registre ao menos 3 movimentações do negócio em Vendas e Despesas para gerar uma projeção baseada no histórico.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label htmlFor="growth-slider" className="block text-xs font-semibold text-ink-primary">
                  Premissa de variação nas entradas: <strong>{growthPercent}%</strong>
                </label>
                <input
                  id="growth-slider"
                  type="range"
                  min={-30}
                  max={40}
                  step={5}
                  value={growthPercent}
                  onChange={(e) => setGrowthPercent(Number(e.target.value))}
                  className="w-full max-w-md mt-2 accent-wave-violet"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="p-3.5 rounded-xl bg-surface-canvas border border-subtle">
                  <span className="text-xs text-ink-secondary">Entradas projetadas</span>
                  <p className="font-bold text-lg text-wave-teal tabular-nums-finance mt-1">
                    {formatBRL(projectedNextIncome)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-canvas border border-subtle">
                  <span className="text-xs text-ink-secondary">Saídas mantidas como base</span>
                  <p className="font-bold text-lg text-wave-coral tabular-nums-finance mt-1">
                    {formatBRL(projectedNextExpense)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-canvas border border-subtle">
                  <span className="text-xs text-ink-secondary">Saldo projetado</span>
                  <p
                    className={`font-bold text-lg tabular-nums-finance mt-1 ${
                      projectedNextBalance >= 0 ? "text-wave-deep" : "text-wave-danger"
                    }`}
                  >
                    {formatBRL(projectedNextBalance)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-ink-secondary bg-surface-canvas p-3 rounded-xl border border-subtle">
                <strong>Premissas e limitações:</strong> Estimativa calculada a partir dos registros atuais do ambiente ({summary.transactionCount} movimentações do negócio) e da variação configurada de {growthPercent}%. Não considera sazonalidade de múltiplos meses nem garante resultados futuros.
              </p>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}