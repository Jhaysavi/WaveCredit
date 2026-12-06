"use client";

import React, { useState } from "react";
import { PlusCircle, Upload, Check, ShieldCheck, AlertCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { useWaveCredit } from "@/context/WaveCreditContext";
import {
  PaymentMethod,
  TransactionCategory,
  TransactionType,
} from "@/types/wavecredit";
import { formatBRL } from "@/lib/finance";

interface DraftRow {
  tempId: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  isBusiness: boolean;
  possibleDuplicate: boolean;
}

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export default function SalesExpensesPage() {
  const {
    transactions,
    addTransaction,
    addTransactionsBatch,
    registerStatement,
  } = useWaveCredit();

  // Formulário manual
  const [type, setType] = useState<TransactionType>("income");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState<TransactionCategory>("venda");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [isBusiness, setIsBusiness] = useState(true);
  const [notes, setNotes] = useState("");
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Submissão de extrato CSV com revisão antes de gravar
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [draftRows, setDraftRows] = useState<DraftRow[]>([]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount.replace(",", "."));
    if (!description.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setFeedbackMsg("Preencha uma descrição e um valor maior que zero.");
      return;
    }

    const effectiveDate = date || new Date().toISOString().slice(0, 10);

    addTransaction({
      description: description.trim(),
      amount: numericAmount,
      date: effectiveDate,
      type,
      category: isBusiness ? category : "pessoal_misturado",
      paymentMethod,
      notes: notes.trim() || undefined,
      origin: "informed",
      isBusiness,
    });

    setDescription("");
    setAmount("");
    setNotes("");
    setFeedbackMsg("Movimentação registrada com sucesso (origem: Dado informado).");
  };

  const classifyLine = (
    desc: string,
    rawVal: number
  ): {
    type: TransactionType;
    category: TransactionCategory;
    isBusiness: boolean;
  } => {
    const lower = desc.toLowerCase();
    const isPersonal =
      lower.includes("mercado") ||
      lower.includes("supermercado") ||
      lower.includes("farmacia") ||
      lower.includes("escola") ||
      lower.includes("pessoal");

    if (isPersonal) {
      return {
        type: rawVal >= 0 ? "income" : "expense",
        category: "pessoal_misturado",
        isBusiness: false,
      };
    }

    if (lower.includes("transferencia") || lower.includes("entre contas")) {
      return {
        type: "transfer",
        category: "transferencia_propria",
        isBusiness: true,
      };
    }

    if (rawVal >= 0) {
      return {
        type: "income",
        category:
          lower.includes("servico") || lower.includes("serviço")
            ? "servico"
            : "venda",
        isBusiness: true,
      };
    }

    return {
      type: "expense",
      category:
        lower.includes("das") || lower.includes("imposto")
          ? "impostos"
          : lower.includes("luz") ||
            lower.includes("agua") ||
            lower.includes("internet")
          ? "contas_fixas"
          : "despesas_variaveis",
      isBusiness: true,
    };
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    setDraftRows([]);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      setFileError("Arquivo acima do limite de 2 MB.");
      return;
    }

    const ext = file.name.split(".").pop()?.toUpperCase();
    if (ext !== "CSV") {
      setFileError(
        "Neste MVP operacional, a leitura automática direta suporta arquivos CSV (data, descricao, valor). Arquivos OFX ou PDF podem ser testados na próxima etapa."
      );
      return;
    }

    const text = await file.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const fallbackDate = new Date().toISOString().slice(0, 10);
    const parsed: DraftRow[] = [];

    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i]
        .split(/[;,]/)
        .map((c) => c.trim().replace(/^"|"$/g, ""));
      if (i === 0 && cols[0]?.toLowerCase().includes("data")) continue;
      if (cols.length < 3) continue;

      const rowDate = cols[0] || fallbackDate;
      const rowDesc = cols[1] || "Movimentação importada";
      const rawNum = Number(cols[2].replace(",", "."));
      if (Number.isNaN(rawNum) || rawNum === 0) continue;

      const classified = classifyLine(rowDesc, rawNum);
      const absAmount = Math.abs(rawNum);
      const possibleDuplicate = transactions.some(
        (existing) =>
          existing.description.toLowerCase() === rowDesc.toLowerCase() &&
          existing.amount === absAmount
      );

      parsed.push({
        tempId: `draft-${i}-${Math.random().toString(36).slice(2, 6)}`,
        date: rowDate,
        description: rowDesc,
        amount: absAmount,
        type: classified.type,
        category: classified.category,
        isBusiness: classified.isBusiness,
        possibleDuplicate,
      });
    }

    if (parsed.length === 0) {
      setFileError(
        "Não foi possível extrair linhas válidas. Use o formato: data,descricao,valor (ex: 2026-12-05,Venda Pix,250.00)."
      );
      return;
    }

    setUploadedFileName(file.name);
    setDraftRows(parsed);
  };

  const toggleDraftBusiness = (tempId: string) => {
    setDraftRows((prev) =>
      prev.map((row) =>
        row.tempId === tempId
          ? {
              ...row,
              isBusiness: !row.isBusiness,
              category: !row.isBusiness
                ? "despesas_variaveis"
                : "pessoal_misturado",
            }
          : row
      )
    );
  };

  const confirmImport = () => {
    if (draftRows.length === 0) return;

    addTransactionsBatch(
      draftRows.map((row) => ({
        date: row.date,
        description: row.description,
        amount: row.amount,
        type: row.type,
        category: row.category,
        paymentMethod: "pix",
        origin: "extracted",
        isBusiness: row.isBusiness,
        notes: row.possibleDuplicate
          ? "Marcado como possível duplicidade na revisão"
          : undefined,
      }))
    );

    if (uploadedFileName) {
      registerStatement({
        id: `stmt-${Date.now()}`,
        fileName: uploadedFileName,
        fileType: "CSV",
        uploadedAt: new Date().toISOString(),
        totalRecords: draftRows.length,
        status: "confirmed",
      });
    }

    setFeedbackMsg(
      `${draftRows.length} movimentações confirmadas e enviadas para o histórico (origem: Dado extraído).`
    );
    setDraftRows([]);
    setUploadedFileName(null);
  };

  return (
    <AppShell>
      <div className="page-stack">
        <PageHeader
          eyebrow="REGISTROS DO NEGÓCIO"
          title="Vendas e despesas"
          description="Registre suas movimentações ou importe um extrato CSV com revisão antes de salvar."
          icon={PlusCircle}
        />

        {feedbackMsg && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-sm text-ink-primary font-medium"
          >
            {feedbackMsg}
          </div>
        )}

        {/* Registro manual */}
        <section
          aria-label="Registro manual de movimentação"
          className="rounded-2xl bg-surface-elevated border border-subtle p-4 sm:p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-ink-primary flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-wave-violet" aria-hidden="true" />
            <span>Registro manual</span>
          </h2>

          <form
            onSubmit={handleManualSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <div>
              <label htmlFor="tx-type" className="block text-xs font-semibold mb-1">
                Tipo de movimentação
              </label>
              <select
                id="tx-type"
                value={type}
                onChange={(e) => {
                  const nextType = e.target.value as TransactionType;
                  setType(nextType);
                  setCategory(
                    nextType === "income" ? "venda" : "despesas_variaveis"
                  );
                }}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              >
                <option value="income">Entrada (receita)</option>
                <option value="expense">Saída (despesa)</option>
                <option value="transfer">Transferência</option>
              </select>
            </div>

            <div>
              <label htmlFor="tx-amount" className="block text-xs font-semibold mb-1">
                Valor (R$)
              </label>
              <input
                id="tx-amount"
                type="text"
                inputMode="decimal"
                placeholder="Ex: 150,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
                required
              />
            </div>

            <div>
              <label htmlFor="tx-date" className="block text-xs font-semibold mb-1">
                Data (padrão: hoje se vazio)
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="tx-desc" className="block text-xs font-semibold mb-1">
                Descrição
              </label>
              <input
                id="tx-desc"
                type="text"
                placeholder="Ex: Venda de bolo no Pix ou Compra de farinha"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="tx-category" className="block text-xs font-semibold mb-1">
                Categoria
              </label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as TransactionCategory)
                }
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              >
                <option value="venda">Venda</option>
                <option value="servico">Prestação de serviço</option>
                <option value="outros_recebimentos">Outros recebimentos</option>
                <option value="mercadorias">Compra de mercadorias</option>
                <option value="fornecedores">Pagamento de fornecedores</option>
                <option value="contas_fixas">Contas fixas</option>
                <option value="despesas_variaveis">Despesas variáveis</option>
                <option value="impostos">Impostos</option>
                <option value="transporte">Transporte</option>
                <option value="outros_gastos">Outros gastos</option>
              </select>
            </div>

            <div>
              <label htmlFor="tx-payment" className="block text-xs font-semibold mb-1">
                Forma de pagamento
              </label>
              <select
                id="tx-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              >
                <option value="pix">Pix</option>
                <option value="dinheiro">Dinheiro</option>
                <option value="cartao_debito">Cartão de débito</option>
                <option value="cartao_credito">Cartão de crédito</option>
                <option value="boleto">Boleto</option>
                <option value="transferencia">Transferência</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-2 sm:pt-6">
              <input
                id="tx-business"
                type="checkbox"
                checked={isBusiness}
                onChange={(e) => setIsBusiness(e.target.checked)}
                className="w-5 h-5 rounded accent-wave-violet"
              />
              <label
                htmlFor="tx-business"
                className="text-xs font-medium text-ink-primary"
              >
                Movimentação do negócio (desmarque se for gasto pessoal)
              </label>
            </div>

            <div>
              <label htmlFor="tx-notes" className="block text-xs font-semibold mb-1">
                Observação (opcional)
              </label>
              <input
                id="tx-notes"
                type="text"
                placeholder="Ex: Encomenda para sábado"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-wave-violet text-white font-semibold text-sm hover:bg-wave-deep transition"
              >
                Salvar movimentação
              </button>
            </div>
          </form>
        </section>

        {/* Submissão de extrato com revisão prévia */}
        <section
          aria-label="Submeter extrato"
          className="rounded-2xl bg-surface-elevated border border-subtle p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg text-ink-primary flex items-center gap-2">
                <Upload className="w-5 h-5 text-wave-violet" aria-hidden="true" />
                <span>Submeter extrato</span>
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                A WaveCredit nunca pede senha bancária. Você revisa e confirma cada item antes de incluir no histórico.
              </p>
            </div>
            <span className="text-xs font-medium text-wave-teal flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Revisão obrigatória antes de importar
            </span>
          </div>

          <div className="p-4 rounded-xl bg-surface-canvas border border-dashed border-wave-lilac space-y-2">
            <label
              htmlFor="statement-file"
              className="block text-xs font-semibold text-ink-primary"
            >
              Enviar arquivo CSV (até 2 MB · colunas: data, descricao, valor)
            </label>
            <input
              id="statement-file"
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="block w-full text-xs text-ink-secondary file:mr-3 file:min-h-[40px] file:px-4 file:rounded-xl file:border-0 file:bg-wave-lavender file:text-wave-deep file:font-semibold hover:file:bg-wave-lilac/40"
            />
          </div>

          {fileError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-wave-danger flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          {draftRows.length > 0 && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-ink-primary">
                  Revisão preliminar ({draftRows.length} itens de {uploadedFileName})
                </h3>
                <button
                  type="button"
                  onClick={confirmImport}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-wave-teal text-white font-semibold text-sm hover:opacity-95 transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Confirmar importação</span>
                </button>
              </div>

              <div className="responsive-table">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-surface-subtle text-wave-deep">
                    <tr>
                      <th className="p-3">Data</th>
                      <th className="p-3">Descrição</th>
                      <th className="p-3">Valor</th>
                      <th className="p-3">Classificação</th>
                      <th className="p-3">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-subtle">
                    {draftRows.map((row) => (
                      <tr key={row.tempId} className="bg-surface-elevated">
                        <td className="p-3 whitespace-nowrap" data-label="Data">{row.date}</td>
                        <td className="p-3" data-label="Descrição">
                          <span className="font-medium block">{row.description}</span>
                          {row.possibleDuplicate && (
                            <span className="inline-block mt-1 text-[11px] font-semibold text-wave-amber bg-amber-50 px-2 py-0.5 rounded">
                              Possível duplicidade detectada
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-semibold tabular-nums-finance whitespace-nowrap" data-label="Valor">
                          {formatBRL(row.amount)}
                        </td>
                        <td className="p-3" data-label="Classificação">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                              row.isBusiness
                                ? "bg-wave-lavender text-wave-deep"
                                : "bg-amber-100 text-wave-amber"
                            }`}
                          >
                            {row.isBusiness ? "Negócio" : "Pessoal"} · {row.type}
                          </span>
                        </td>
                        <td className="p-3" data-label="Ação">
                          <button
                            type="button"
                            onClick={() => toggleDraftBusiness(row.tempId)}
                            className="min-h-[36px] px-2.5 py-1 rounded-lg border border-subtle text-xs font-semibold hover:bg-surface-subtle"
                          >
                            {row.isBusiness ? "Marcar pessoal" : "Marcar negócio"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
