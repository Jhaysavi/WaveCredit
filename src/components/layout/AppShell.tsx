"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  PlusCircle,
  ArrowLeftRight,
  Activity,
  Landmark,
  FileCheck2,
  GraduationCap,
  UserCog,
  Sparkles,
} from "lucide-react";
import { useWaveCredit } from "@/context/WaveCreditContext";
import { GuideAssistant } from "@/components/assistant/GuideAssistant";

const NAV_ITEMS = [
  { href: "/", label: "Painel", fullLabel: "Painel inicial", icon: LayoutDashboard },
  { href: "/jornada", label: "Jornada", fullLabel: "Minha Jornada de Crédito", icon: Compass },
  { href: "/vendas-despesas", label: "Lançar", fullLabel: "Vendas e despesas", icon: PlusCircle },
  { href: "/movimentacoes", label: "Extrato", fullLabel: "Movimentações", icon: ArrowLeftRight },
  { href: "/saude-financeira", label: "Saúde", fullLabel: "Saúde financeira", icon: Activity },
  { href: "/credito", label: "Crédito", fullLabel: "Crédito e simulador", icon: Landmark },
  { href: "/passaporte", label: "Passaporte", fullLabel: "Passaporte Financeiro", icon: FileCheck2 },
  { href: "/educacao", label: "Educação", fullLabel: "Educação financeira", icon: GraduationCap },
  { href: "/conta", label: "Conta", fullLabel: "Conta e demonstração", icon: UserCog },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { environment, setEnvironment, profile, lastUpdatedLabel } = useWaveCredit();

  return (
    <div className="min-h-screen bg-surface-canvas text-ink-primary flex flex-col">
      {/* Skip link para acessibilidade teclado / leitor de tela */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-wave-violet focus:px-4 focus:py-2 focus:text-white focus:font-semibold"
      >
        Ir para o conteúdo principal
      </a>

      {/* Banner de separação estrita: Ambiente Demonstrativo vs Dados Reais */}
      <div
        role="region"
        aria-label="Indicador de ambiente de dados"
        className={`w-full px-4 py-2 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 border-b ${
          environment === "demo"
            ? "bg-wave-lavender text-wave-deep border-wave-lilac"
            : "bg-wave-deep text-white border-wave-deep"
        }`}
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {environment === "demo" ? (
              <>
                <strong>Ambiente Demonstrativo</strong> — Dados fictícios de exemplo. Nenhuma movimentação fictícia é misturada aos dados reais.
              </>
            ) : (
              <>
                <strong>Ambiente Real</strong> — Seus registros próprios e locais ({profile.businessName}).
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-xs opacity-80">{lastUpdatedLabel}</span>
          <button
            type="button"
            onClick={() => setEnvironment(environment === "demo" ? "real" : "demo")}
            className="min-h-[36px] px-3 py-1 rounded-full font-semibold text-xs bg-white text-wave-deep border border-wave-violet/30 hover:bg-surface-subtle transition"
          >
            {environment === "demo" ? "Mudar para Dados Reais" : "Voltar para Demonstração"}
          </button>
        </div>
      </div>

      {/* Cabeçalho principal */}
      <header className="sticky top-0 z-30 bg-surface-elevated/95 backdrop-blur border-b border-subtle">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 min-h-[44px] pr-2"
            aria-label="WaveCredit — Página inicial"
          >
            <div className="w-9 h-9 rounded-xl bg-wave-violet flex items-center justify-center text-white font-display font-bold text-lg shadow-sm">
              W
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-wave-deep block leading-none">
                WaveCredit
              </span>
              <span className="text-[11px] text-ink-secondary hidden sm:block">
                Organize · Comprove · Descubra · Cresça
              </span>
            </div>
          </Link>

          <div className="text-right">
            <p className="text-xs sm:text-sm font-semibold text-ink-primary truncate max-w-[180px] sm:max-w-xs">
              {profile.businessName}
            </p>
            <p className="text-[11px] text-ink-secondary">
              {profile.formalization} · {profile.monthsActive} {profile.monthsActive === 1 ? "mês" : "meses"}
            </p>
          </div>
        </div>
      </header>

      {/* Corpo com navegação lateral no desktop e conteúdo principal */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        <aside
          aria-label="Navegação principal"
          className="hidden lg:block w-64 shrink-0 border-r border-subtle bg-surface-elevated/60 p-3"
        >
          <nav className="space-y-1 sticky top-20">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[44px] transition ${
                    active
                      ? "bg-wave-violet text-white font-semibold shadow-sm"
                      : "text-ink-primary hover:bg-wave-lavender/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.fullLabel}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main
          id="main-content"
        className="flex-1 px-4 py-5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10 max-w-5xl w-full mx-auto"
        >
          {children}
        </main>
      </div>

      {/* Assistente Inteligente Transversal */}
      <GuideAssistant />

      {/* Barra inferior fixa Mobile-First (alvos >= 44px) */}
      <nav
        aria-label="Navegação rápida mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-elevated border-t border-subtle px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
          {[
            NAV_ITEMS[0],
            NAV_ITEMS[2],
            NAV_ITEMS[3],
            NAV_ITEMS[5],
            NAV_ITEMS[1],
          ].map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl text-[11px] font-medium transition ${
                  active
                    ? "bg-wave-lavender text-wave-deep font-semibold"
                    : "text-ink-secondary hover:bg-surface-subtle/60"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
