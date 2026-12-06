"use client";

import React, { useState } from "react";
import { FileCheck2, Download, ShieldCheck, CheckCircle2, XCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { calculateCashFlowSummary, formatBRL } from "@/lib/finance";
import { generateSHA256 } from "@/lib/crypto";

export default function PassportPage() {
  const { transactions, profile, environment, reports, generatePassportReport } =
    useWaveCredit();
  const summary = calculateCashFlowSummary(transactions);

  const [periodLabel, setPeriodLabel] = useState("Período atual consolidado");
  const [isGenerating, setIsGenerating] = useState(false);
  const [verifyInput, setVerifyInput] = useState("");
  const [verifyResult, setVerifyResult] = useState<"match" | "mismatch" | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await generatePassportReport(periodLabel.trim() || "Período atual");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCsv = () => {
    const header = "data,descricao,tipo,categoria,valor,escopo,origem\n";
    const rows = transactions
      .map((t) =>
        [
          t.date,
          `"${t.description.replaceAll('"', '""')}"`,
          t.type,
          t.category,
          t.amount.toFixed(2),
          t.isBusiness ? "negocio" : "pessoal",
          t.origin,
        ].join(",")
      )
      .join("\n");

    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wavecredit-passaporte-${environment}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleVerifyHash = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = verifyInput.trim().toLowerCase();
    if (!clean) return;
    // Se colar um texto/payload, calcula SHA-256; se colar um hash hex de 64 chars, compara diretamente
    const candidateHash = /^[a-f0-9]{64}$/.test(clean)
      ? clean
      : await generateSHA256(verifyInput.trim());

    const found = reports.some((r) => r.sha256Hash.toLowerCase() === candidateHash);
    setVerifyResult(found ? "match" : "mismatch");
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary">
            Passaporte Financeiro
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Relatórios consolidados, exportação CSV e verificação de integridade com hash SHA-256.
          </p>
        </div>

        {/* Gerador de versão verificável */}
        <section
          aria-label="Gerar Passaporte Financeiro"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-ink-primary flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-wave-violet" aria-hidden="true" />
            <span>Gerar versão estruturada e verificável</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-surface-canvas p-4 rounded-xl border border-subtle tabular-nums-finance text-xs sm:text-sm">
            <div>
              <span className="text-ink-secondary block">Negócio</span>
              <strong>{profile.businessName}</strong>
            </div>
            <div>
              <span className="text-ink-secondary block">Entradas / Saídas</span>
              <strong>
                {formatBRL(summary.totalIncome)} / {formatBRL(summary.totalExpense)}
              </strong>
            </div>
            <div>
              <span className="text-ink-secondary block">Resultado líquido do período</span>
              <strong>{formatBRL(summary.periodBalance)}</strong>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="period-label" className="sr-only">
                Identificação do período
              </label>
              <input
                id="period-label"
                type="text"
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                placeholder="Ex: Dezembro/2026"
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-wave-violet text-white font-semibold text-sm hover:bg-wave-deep transition"
            >
              {isGenerating ? "Gerando hash..." : "Gerar relatório com SHA-256"}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-elevated text-wave-deep border border-wave-violet/40 font-semibold text-sm hover:bg-wave-lavender/50 transition flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>
          </div>

          <p className="text-xs text-ink-secondary flex items-start gap-1.5">
            <ShieldCheck className="w-4 h-4 text-wave-teal shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Apenas o hash SHA-256 é usado para comprovar integridade (com referência simulada em Solana Devnet). Dados bancários ou pessoais nunca são publicados na blockchain.
            </span>
          </p>
        </section>

        {/* Histórico de versões */}
        <section aria-label="Versões geradas" className="space-y-3">
          <h2 className="font-display font-bold text-lg text-ink-primary">
            Histórico de versões ({reports.length})
          </h2>

          {reports.length === 0 ? (
            <p className="rounded-2xl bg-surface-elevated border border-subtle p-5 text-sm text-ink-secondary">
              Nenhuma versão gerada ainda. Clique em &ldquo;Gerar relatório com SHA-256&rdquo; para criar a primeira.
            </p>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-2xl bg-surface-elevated border border-subtle p-4 space-y-2 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-wave-deep">
                      Versão v{rep.version} — {rep.periodLabel}
                    </span>
                    <span className="text-xs text-ink-secondary">
                      {new Date(rep.generatedAt).toLocaleString("pt-BR")} ·{" "}
                      {rep.environment === "demo" ? "Demonstração" : "Real"}
                    </span>
                  </div>
                  <p className="text-xs text-ink-secondary break-all font-mono bg-surface-canvas p-2 rounded-lg border border-subtle">
                    SHA-256: {rep.sha256Hash}
                  </p>
                  {rep.solanaTxId && (
                    <p className="text-xs text-ink-secondary break-all">
                      Referência Devnet (simulada): <code>{rep.solanaTxId}</code>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Verificação de integridade */}
        <section
          aria-label="Verificar integridade de hash"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-3"
        >
          <h2 className="font-display font-bold text-base text-ink-primary">
            Verificar integridade
          </h2>
          <form onSubmit={handleVerifyHash} className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="verify-hash" className="sr-only">
              Hash SHA-256 para conferir
            </label>
            <input
              id="verify-hash"
              type="text"
              placeholder="Cole um hash SHA-256 gerado acima para conferir..."
              value={verifyInput}
              onChange={(e) => {
                setVerifyInput(e.target.value);
                setVerifyResult(null);
              }}
              className="flex-1 min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-xs sm:text-sm font-mono"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-wave-deep text-white font-semibold text-sm hover:opacity-95 transition"
            >
              Conferir integridade
            </button>
          </form>

          {verifyResult === "match" && (
            <p className="text-xs font-semibold text-wave-teal flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Hash encontrado nas versões geradas: integridade confirmada.
            </p>
          )}
          {verifyResult === "mismatch" && (
            <p className="text-xs font-semibold text-wave-danger flex items-center gap-1.5">
              <XCircle className="w-4 h-4" aria-hidden="true" />
              Hash não corresponde a nenhuma versão registrada neste navegador.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}