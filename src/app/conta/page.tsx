"use client";

import React, { useState } from "react";
import { RotateCcw, Shield } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/ui/PageHeader";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { BusinessProfile } from "@/types/wavecredit";

export default function AccountPage() {
  const {
    environment,
    setEnvironment,
    profile,
    updateProfile,
    resetCurrentEnvironment,
  } = useWaveCredit();

  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [segment, setSegment] = useState(profile.segment);
  const [formalization, setFormalization] =
    useState<BusinessProfile["formalization"]>(profile.formalization);
  const [monthsActive, setMonthsActive] = useState(String(profile.monthsActive));
  const [informedBankBalance, setInformedBankBalance] = useState(
    String(profile.informedBankBalance)
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const [previousProfile, setPreviousProfile] = useState(profile);
  if (previousProfile !== profile) {
    setPreviousProfile(profile);
    setOwnerName(profile.ownerName);
    setBusinessName(profile.businessName);
    setSegment(profile.segment);
    setFormalization(profile.formalization);
    setMonthsActive(String(profile.monthsActive));
    setInformedBankBalance(String(profile.informedBankBalance));
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ownerName: ownerName.trim() || "Empreendedora",
      businessName: businessName.trim() || "Meu Negócio",
      segment: segment.trim() || "Serviços",
      formalization,
      monthsActive: Math.max(0, Number(monthsActive) || 0),
      informedBankBalance: Number(informedBankBalance.replace(",", ".")) || 0,
    });
    setSavedNotice(true);
  };

  return (
    <AppShell>
      <div className="page-stack">
        <PageHeader
          eyebrow="PERFIL E PREFERÊNCIAS"
          title="Conta e ambiente"
          description="Gerencie os dados do negócio, alterne entre Demonstração e Dados Reais e controle sua privacidade."
        />

        {/* Alternância de ambiente */}
        <section
          aria-label="Ambiente de uso"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-ink-primary">
            Modo de ambiente
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Os dados de demonstração e os dados reais ficam separados. Nenhuma movimentação fictícia entra no seu histórico real.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setEnvironment("demo")}
              aria-pressed={environment === "demo"}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                environment === "demo"
                  ? "bg-wave-violet text-white border-wave-violet"
                  : "bg-surface-canvas text-ink-primary border-subtle"
              }`}
            >
              Ambiente Demonstrativo
            </button>
            <button
              type="button"
              onClick={() => setEnvironment("real")}
              aria-pressed={environment === "real"}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition ${
                environment === "real"
                  ? "bg-wave-deep text-white border-wave-deep"
                  : "bg-surface-canvas text-ink-primary border-subtle"
              }`}
            >
              Dados Reais
            </button>
          </div>
        </section>

        {/* Perfil do negócio */}
        <section
          aria-label="Perfil do negócio"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-ink-primary">
            Perfil do negócio ({environment === "demo" ? "Demonstração" : "Real"})
          </h2>

          {savedNotice && (
            <div
              role="status"
              className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs sm:text-sm text-ink-primary font-medium"
            >
              Informações do perfil salvas.
            </div>
          )}

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="owner-name" className="block text-xs font-semibold mb-1">
                Seu nome
              </label>
              <input
                id="owner-name"
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="business-name" className="block text-xs font-semibold mb-1">
                Nome do negócio
              </label>
              <input
                id="business-name"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="business-segment" className="block text-xs font-semibold mb-1">
                Segmento / atividade
              </label>
              <input
                id="business-segment"
                type="text"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="formalization" className="block text-xs font-semibold mb-1">
                Formalização
              </label>
              <select
                id="formalization"
                value={formalization}
                onChange={(e) =>
                  setFormalization(e.target.value as BusinessProfile["formalization"])
                }
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm"
              >
                <option value="MEI">MEI</option>
                <option value="Autônoma">Profissional autônoma</option>
                <option value="ME">Microempresa (ME)</option>
                <option value="Informal">Ainda sem CNPJ / informal</option>
              </select>
            </div>

            <div>
              <label htmlFor="months-active" className="block text-xs font-semibold mb-1">
                Tempo de funcionamento (meses)
              </label>
              <input
                id="months-active"
                type="number"
                min={0}
                value={monthsActive}
                onChange={(e) => setMonthsActive(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
              />
            </div>

            <div>
              <label htmlFor="informed-balance" className="block text-xs font-semibold mb-1">
                Saldo informado pela usuária (R$)
              </label>
              <input
                id="informed-balance"
                type="text"
                inputMode="decimal"
                value={informedBankBalance}
                onChange={(e) => setInformedBankBalance(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-subtle bg-surface-canvas px-3 text-sm tabular-nums-finance"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={resetCurrentEnvironment}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-subtle text-xs sm:text-sm font-semibold text-ink-secondary hover:bg-surface-subtle flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Restaurar ambiente atual</span>
              </button>

              <button
                type="submit"
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-wave-violet text-white font-semibold text-sm hover:bg-wave-deep transition"
              >
                Salvar perfil
              </button>
            </div>
          </form>
        </section>

        {/* Privacidade e LGPD */}
        <section
          aria-label="Privacidade e transparência"
          className="rounded-2xl bg-surface-elevated border border-subtle p-5 space-y-2 text-xs sm:text-sm text-ink-secondary"
        >
          <h2 className="font-display font-bold text-base text-ink-primary flex items-center gap-2">
            <Shield className="w-4 h-4 text-wave-teal" aria-hidden="true" />
            <span>Privacidade e transparência</span>
          </h2>
          <p>
            Nesta versão local, seus lançamentos, relatórios e configurações ficam armazenados no seu navegador (`localStorage`). Você pode excluir movimentações ou restaurar o ambiente a qualquer momento.
          </p>
        </section>
      </div>
    </AppShell>
  );
}