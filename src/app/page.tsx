"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Upload,
  Plus,
  Landmark,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { calculateCashFlowSummary, formatBRL } from "@/lib/finance";

export default function DashboardPage() {
  const { transactions, profile, journeySteps, environment } = useWaveCredit();
  const summary = calculateCashFlowSummary(transactions);

  const completedCount = journeySteps.filter((s) => s.completed).length;
  const journeyPercent = Math.round((completedCount / journeySteps.length) * 100);
  const nextStep = journeySteps.find((s) => !s.completed);

  const recentTx = transactions.slice(0, 5);

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Cabeçalho e atalhos principais */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary">
              Painel inicial
            </h1>
            <p className="text-sm text-ink-secondary mt-1">
              Visão clara de entradas, saídas, saldo do período e preparação para o crédito.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/vendas-despesas"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-wave-violet text-white font-semibold text-sm hover:bg-wave-deep transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Registrar movimentação</span>
            </Link>
            <Link
              href="/vendas-despesas?extrato=1"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-elevated text-wave-deep border border-wave-violet/40 font-semibold text-sm hover:bg-wave-lavender/50 transition flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Submeter extrato</span>
            </Link>
            <Link
              href="/credito"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-surface-elevated text-ink-primary border border-subtle font-semibold text-sm hover:bg-surface-subtle transition flex items-center gap-1.5"
            >
              <Landmark className="w-4 h-4" aria-hidden="true" />
              <span>Oportunidades</span>
            </Link>
          </div>
        </div>

        {/* Cartões de indicadores financeiros (algoritmos tabulares) */}
        <section aria-label="Indicadores financeiros" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
              <span>TOTAL DE ENTRADAS</span>
              <ArrowUpRight className="w-4 h-4 text-wave-teal" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display font-bold text-2xl text-wave-teal tabular-nums-finance">
              {formatBRL(summary.totalIncome)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Receitas do negócio registradas no período
            </p>
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
              <span>TOTAL DE SAÍDAS</span>
              <ArrowDownRight className="w-4 h-4 text-wave-coral" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display font-bold text-2xl text-wave-coral tabular-nums-finance">
              {formatBRL(summary.totalExpense)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Despesas e custos do negócio no período
            </p>
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
              <span>SALDO DO PERÍODO</span>
              <Wallet className="w-4 h-4 text-wave-violet" aria-hidden="true" />
            </div>
            <p
              className={`mt-2 font-display font-bold text-2xl tabular-nums-finance ${
                summary.periodBalance >= 0 ? "text-ink-primary" : "text-wave-danger"
              }`}
            >
              {formatBRL(summary.periodBalance)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Calculado: entradas menos saídas
            </p>
          </div>

          <div className="rounded-2xl bg-surface-elevated border border-subtle p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
              <span>SALDO INFORMADO</span>
              <Wallet className="w-4 h-4 text-ink-secondary" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display font-bold text-2xl text-ink-primary tabular-nums-finance">
              {formatBRL(profile.informedBankBalance)}
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              Informado pela usuária (não é saldo bancário confirmado)
            </p>
          </div>
        </section>

        {/* Alertas financeiros & Progresso na Jornada */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <section
            aria-label="Alertas financeiros"
            className="lg:col-span-1 rounded-2xl bg-surface-elevated border border-subtle p-4 space-y-3"
          >
            <h2 className="font-display font-bold text-base text-ink-primary flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-wave-amber" aria-hidden="true" />
              <span>Alertas e atenção</span>
            </h2>

            {summary.personalMixedCount > 0 ? (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-ink-primary space-y-1">
                <p className="font-semibold text-wave-amber">
                  {summary.personalMixedCount} {summary.personalMixedCount === 1 ? "lançamento separado" : "lançamentos separados"} como pessoal
                </p>
                <p>
                  Manter gastos pessoais fora do caixa do negócio ajuda a enxergar o resultado real.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-ink-primary flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-wave-teal shrink-0 mt-0.5" aria-hidden="true" />
                <p>Nenhuma movimentação pessoal misturada identificada nos lançamentos atuais.</p>
              </div>
            )}

            {environment === "real" && transactions.length === 0 && (
              <div className="p-3 rounded-xl bg-wave-lavender/50 border border-wave-lilac text-xs">
                <p className="font-semibold text-wave-deep">Ambiente real sem lançamentos ainda</p>
                <p className="mt-0.5 text-ink-secondary">
                  Comece registrando uma venda ou despesa para gerar seus indicadores.
                </p>
              </div>
            )}
          </section>

          <section
            aria-label="Progresso na Jornada de Crédito"
            className="lg:col-span-2 rounded-2xl bg-surface-elevated border border-subtle p-4 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base text-ink-primary">
                  Minha Jornada de Crédito
                </h2>
                <span className="text-sm font-bold text-wave-violet tabular-nums-finance">
                  {journeyPercent}% concluído ({completedCount}/{journeySteps.length})
                </span>
              </div>

              <div
                role="progressbar"
                aria-valuenow={journeyPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progresso da Jornada de Crédito"
                className="w-full h-3 rounded-full bg-surface-subtle overflow-hidden mt-2.5"
              >
                <div
                  className="h-full bg-wave-violet transition-all duration-300"
                  style={{ width: `${journeyPercent}%` }}
                />
              </div>

              {nextStep && (
                <div className="mt-3 p-3 rounded-xl bg-surface-canvas border border-subtle">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-wave-violet">
                    Próxima etapa recomendada
                  </span>
                  <p className="font-semibold text-sm text-ink-primary mt-0.5">
                    {nextStep.id}. {nextStep.title}
                  </p>
                  <p className="text-xs text-ink-secondary mt-0.5">{nextStep.description}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-ink-secondary">
                Concluir a jornada não significa aprovação de crédito.
              </span>
              <Link
                href="/jornada"
                className="min-h-[40px] px-4 py-2 rounded-xl bg-wave-lavender text-wave-deep font-semibold text-xs hover:bg-wave-lilac/40 transition flex items-center"
              >
                Abrir jornada completa
              </Link>
            </div>
          </section>
        </div>

        {/* Movimentações recentes */}
        <section
          aria-label="Movimentações recentes"
          className="rounded-2xl bg-surface-elevated border border-subtle p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-ink-primary">
              Movimentações recentes
            </h2>
            <Link
              href="/movimentacoes"
              className="text-xs font-semibold text-wave-violet hover:underline"
            >
              Ver todas
            </Link>
          </div>

          {recentTx.length === 0 ? (
            <p className="text-sm text-ink-secondary py-4">
              Nenhuma movimentação cadastrada neste ambiente ainda.
            </p>
          ) : (
            <ul className="divide-y divide-subtle">
              {recentTx.map((tx) => (
                <li
                  key={tx.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink-primary truncate">
                      {tx.description}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {tx.date} · {tx.category.replaceAll("_", " ")} ·{" "}
                      {tx.origin === "informed"
                        ? "Dado informado"
                        : tx.origin === "extracted"
                        ? "Dado extraído"
                        : "Estimado"}
                      {!tx.isBusiness && " · Pessoal"}
                    </p>
                  </div>
                  <span
                    className={`font-semibold tabular-nums-finance shrink-0 ${
                      !tx.isBusiness
                        ? "text-ink-secondary"
                        : tx.type === "income"
                        ? "text-wave-teal"
                        : "text-wave-coral"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"} {formatBRL(tx.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}