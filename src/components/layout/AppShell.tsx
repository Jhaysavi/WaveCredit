"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition } from "react";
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
  LayoutGrid,
  X,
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
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  return (
    <div className="app-shell min-h-screen bg-surface-canvas text-ink-primary">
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
        className={`environment-bar w-full px-4 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 border-b ${
          environment === "demo"
            ? "bg-wave-lavender text-wave-deep border-wave-lilac"
            : "bg-wave-deep text-white border-wave-deep"
        }`}
      >
        <div className="environment-summary flex min-w-0 items-center gap-2">
          <span className="environment-indicator" aria-hidden="true">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
          </span>
          <span className="hidden md:inline">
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
          <span className="md:hidden font-semibold">
            {environment === "demo" ? "Ambiente demonstrativo" : "Dados reais locais"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden lg:inline text-xs opacity-80">{lastUpdatedLabel}</span>
          <button
            type="button"
            onClick={() => setEnvironment(environment === "demo" ? "real" : "demo")}
            className="environment-switch min-h-[44px] px-3.5 py-2 rounded-full font-semibold text-xs bg-white text-wave-deep border border-wave-violet/30 hover:bg-surface-subtle transition"
          >
            <span className="md:hidden">{environment === "demo" ? "Usar dados reais" : "Ver demo"}</span>
            <span className="hidden md:inline">{environment === "demo" ? "Mudar para Dados Reais" : "Voltar para Demonstração"}</span>
          </button>
        </div>
      </div>

      <div className="app-frame">
        <aside aria-label="Navegação principal" className="desktop-sidebar">
          <Link
            href="/"
            className="brand-link flex min-w-0 items-center gap-2.5 min-h-[48px]"
            aria-label="WaveCredit — Página inicial"
          >
            <div className="brand-mark w-10 h-10 rounded-2xl bg-wave-violet flex items-center justify-center text-white font-display font-bold text-lg shadow-sm shrink-0">
              W
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-wave-deep block leading-none">
                WaveCredit
              </span>
              <span className="text-[11px] text-ink-secondary block mt-1">
                Organize · Comprove · Descubra · Cresça
              </span>
            </div>
          </Link>

          <p className="sidebar-label">Seu espaço</p>
          <nav className="sidebar-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`sidebar-link flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium min-h-[46px] transition ${
                    active
                      ? "is-active bg-wave-violet text-white font-semibold shadow-sm"
                      : "text-ink-primary hover:bg-wave-lavender/60"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span>{item.fullLabel}</span>
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-profile">
            <span className="sidebar-avatar" aria-hidden="true">
              {profile.ownerName.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-primary">{profile.ownerName}</p>
              <p className="truncate text-xs text-ink-secondary">{profile.businessName}</p>
            </div>
          </div>
        </aside>

        <div className="app-workspace">
          <header className="workspace-header">
            <Link
              href="/"
              className="mobile-brand"
              aria-label="WaveCredit — Página inicial"
            >
              <span className="brand-mark h-9 w-9 rounded-xl bg-wave-violet flex items-center justify-center text-white font-display font-bold">
                W
              </span>
              <span className="font-display font-bold tracking-tight text-wave-deep">WaveCredit</span>
            </Link>
            <div className="workspace-meta">
              <span className="workspace-meta-label">Seu negócio</span>
              <p className="truncate text-sm font-semibold text-ink-primary">{profile.businessName}</p>
              <p className="hidden text-xs text-ink-secondary sm:block">
                {profile.formalization} · {profile.monthsActive} {profile.monthsActive === 1 ? "mês" : "meses"}
              </p>
            </div>
            <div className="workspace-updated">
              <span className="status-dot" aria-hidden="true" />
              <span>{lastUpdatedLabel}</span>
            </div>
          </header>

          <main id="main-content" className="page-content">
            <ViewTransition key={pathname} enter="rise-in" exit="rise-out" default="none">
              <div key={pathname}>{children}</div>
            </ViewTransition>
          </main>
        </div>
      </div>

      {/* Assistente Inteligente Transversal */}
      <GuideAssistant />

      {/* Barra inferior fixa Mobile-First (alvos >= 44px) */}
      <nav
        aria-label="Navegação rápida mobile"
        className="mobile-nav lg:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
      >
        {mobileMenuOpen && (
          <button
            type="button"
            className="mobile-menu-backdrop"
            aria-label="Fechar menu de navegação"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
        <div
          id="mobile-sections-menu"
          hidden={!mobileMenuOpen}
          className="mobile-nav-panel"
        >
          <div className="mobile-menu-heading">
            <div>
              <span className="page-eyebrow">Navegação</span>
              <p className="font-display font-bold text-ink-primary">Todas as seções</p>
            </div>
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setMobileMenuOpen(false)}
              className="icon-button"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="mobile-menu-grid">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`mobile-menu-link ${active ? "is-active" : ""}`}
                >
                  <span className="mobile-menu-icon">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span>{item.fullLabel}</span>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="mobile-nav-dock">
          {[
            NAV_ITEMS[0],
            NAV_ITEMS[1],
            NAV_ITEMS[2],
            NAV_ITEMS[3],
          ].map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`mobile-nav-link ${active ? "is-active" : ""}`}
              >
                <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-sections-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className={`mobile-nav-link ${mobileMenuOpen ? "is-active" : ""}`}
          >
            <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Mais</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
