"use client";

import React, { useMemo, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { formatBRL } from "@/lib/finance";

export default function TransactionsPage() {
  const { transactions, deleteTransaction, updateTransaction } = useWaveCredit();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense" | "transfer">("all");
  const [scopeFilter, setScopeFilter] = useState<"all" | "business" | "personal">("all");

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (scopeFilter === "business" && !tx.isBusiness) return false;
      if (scopeFilter === "personal" && tx.isBusiness) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          tx.description.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, typeFilter, scopeFilter, search]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary">
            Movimentações
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Histórico centralizado com origem do dado, filtros e separação entre negócio e uso pessoal.
          </p>
        </div>

        {/* Filtros */}
        <div className="rounded-2xl bg-surface-elevated border border-subtle p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <label htmlFor="search-tx" className="sr-only">
              Buscar por descrição
            </label>
            <Search
              className="w-4 h-4 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="search-tx"
              type="text"
              placeholder="Buscar descrição ou categoria..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-subtle bg-surface-canvas text-sm"
            />
          </div>

          <div>
            <label htmlFor="filter-type" className="sr-only">
              Filtrar por tipo
            </label>
            <select
              id="filter-type"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "all" | "income" | "expense" | "transfer")
              }
              className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
            >
              <option value="all">Todos os tipos</option>
              <option value="income">Entradas</option>
              <option value="expense">Saídas</option>
              <option value="transfer">Transferências</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-scope" className="sr-only">
              Filtrar por escopo
            </label>
            <select
              id="filter-scope"
              value={scopeFilter}
              onChange={(e) =>
                setScopeFilter(e.target.value as "all" | "business" | "personal")
              }
              className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
            >
              <option value="all">Negócio + Pessoal</option>
              <option value="business">Apenas negócio</option>
              <option value="personal">Apenas pessoal</option>
            </select>
          </div>
        </div>

        {/* Lista de registros */}
        <div className="rounded-2xl bg-surface-elevated border border-subtle divide-y divide-subtle">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-ink-secondary">
              Nenhuma movimentação encontrada com os filtros selecionados.
            </p>
          ) : (
            filtered.map((tx) => (
              <div
                key={tx.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-ink-primary">
                      {tx.description}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-surface-subtle text-wave-deep font-medium">
                      {tx.origin === "informed"
                        ? "Dado informado"
                        : tx.origin === "extracted"
                        ? "Dado extraído"
                        : "Dado estimado"}
                    </span>
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                        tx.isBusiness
                          ? "bg-emerald-50 text-wave-teal"
                          : "bg-amber-50 text-wave-amber"
                      }`}
                    >
                      {tx.isBusiness ? "Negócio" : "Pessoal"}
                    </span>
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {tx.date} · Categoria: {tx.category.replaceAll("_", " ")} · Pagamento:{" "}
                    {tx.paymentMethod.replaceAll("_", " ")}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span
                    className={`font-bold text-sm sm:text-base tabular-nums-finance ${
                      !tx.isBusiness
                        ? "text-ink-secondary"
                        : tx.type === "income"
                        ? "text-wave-teal"
                        : "text-wave-coral"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"} {formatBRL(tx.amount)}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      updateTransaction(tx.id, { isBusiness: !tx.isBusiness })
                    }
                    className="min-h-[36px] px-2.5 py-1 rounded-lg border border-subtle text-xs font-medium hover:bg-surface-subtle"
                  >
                    {tx.isBusiness ? "Marcar pessoal" : "Marcar negócio"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteTransaction(tx.id)}
                    aria-label={`Excluir ${tx.description}`}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-ink-secondary hover:text-wave-danger hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppShell>
  );
}