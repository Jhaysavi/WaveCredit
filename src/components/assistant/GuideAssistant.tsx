"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircleQuestion, X } from "lucide-react";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { calculateCashFlowSummary, formatBRL } from "@/lib/finance";

export function GuideAssistant() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { transactions, environment } = useWaveCredit();
  const summary = calculateCashFlowSummary(transactions);

  const getContextGuidance = () => {
    if (pathname.startsWith("/vendas-despesas")) {
      return {
        title: "Como registrar e importar sem erro",
        confirmed:
          "Você pode lançar vendas, despesas e importar arquivos CSV com revisão antes de salvar.",
        estimate:
          "Transferências entre contas próprias e gastos pessoais devem ser separados para não distorcer o resultado do negócio.",
        suggestion:
          "Revise cada linha antes de confirmar a importação e marque despesas pessoais como não empresariais.",
      };
    }
    if (pathname.startsWith("/credito")) {
      return {
        title: "Leitura consciente de crédito e parcelas",
        confirmed:
          "As simulações usam matemática financeira educativa e não representam aprovação ou oferta definitiva.",
        estimate:
          `Com base nos registros atuais (${environment === "demo" ? "demonstração" : "reais"}), seu saldo do período é ${formatBRL(summary.periodBalance)}.`,
        suggestion:
          "Compare o custo total, o prazo e o impacto mensal no caixa — e confira o CET oficial antes de contratar.",
      };
    }
    if (pathname.startsWith("/passaporte")) {
      return {
        title: "Integridade do Passaporte Financeiro",
        confirmed:
          "O hash SHA-256 é calculado localmente sobre o conteúdo normalizado do relatório, sem publicar dados bancários na rede.",
        estimate:
          "A comprovação de integridade atesta que o arquivo corresponde ao registro gerado, não a aprovação de crédito.",
        suggestion:
          "Gere uma nova versão sempre que atualizar seus lançamentos para manter o histórico organizado.",
      };
    }
    return {
      title: "Resumo de orientação WaveCredit",
      confirmed:
        `Entradas registradas: ${formatBRL(summary.totalIncome)} · Saídas registradas: ${formatBRL(summary.totalExpense)}.`,
      estimate:
        `Saldo calculado do período (entradas menos saídas): ${formatBRL(summary.periodBalance)}.`,
      suggestion:
        "Mantenha entradas e saídas separadas do uso pessoal e avance uma etapa por vez na Jornada de Crédito.",
    };
  };

  const guidance = getContextGuidance();

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-40">
      {open ? (
        <section
          aria-label="Assistente inteligente de orientação"
          className="w-[calc(100vw-2rem)] max-w-sm rounded-2xl bg-surface-elevated border border-wave-lilac shadow-xl p-4 text-sm space-y-3"
        >
          <div className="flex items-start justify-between gap-2 border-b border-subtle pb-2.5">
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-wave-violet">
                Assistente WaveCredit
              </span>
              <h2 className="font-display font-bold text-base text-ink-primary">
                {guidance.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar assistente"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-ink-secondary hover:bg-surface-subtle"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs leading-relaxed">
            <div className="p-2.5 rounded-xl bg-surface-canvas border border-subtle">
              <strong className="text-wave-teal block mb-0.5">Dado confirmado / regra:</strong>
              <p>{guidance.confirmed}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-canvas border border-subtle">
              <strong className="text-wave-amber block mb-0.5">Cálculo / estimativa:</strong>
              <p>{guidance.estimate}</p>
            </div>
            <div className="p-2.5 rounded-xl bg-wave-lavender/50 border border-wave-lilac/60">
              <strong className="text-wave-deep block mb-0.5">Sugestão prática:</strong>
              <p>{guidance.suggestion}</p>
            </div>
          </div>

          <p className="text-[11px] text-ink-secondary">
            A WaveCredit não inventa taxas, aprovações ou condições bancárias.
          </p>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir assistente de orientação"
          className="min-h-[48px] px-4 py-2.5 rounded-full bg-wave-violet text-white font-semibold text-sm shadow-lg hover:bg-wave-deep transition flex items-center gap-2"
        >
          <MessageCircleQuestion className="w-4 h-4" aria-hidden="true" />
          <span>Ajuda</span>
        </button>
      )}
    </div>
  );
}