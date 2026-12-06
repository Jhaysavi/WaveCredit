"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BusinessProfile,
  EnvironmentMode,
  FinancialPassportReport,
  ImportedStatement,
  JourneyStep,
  Transaction,
} from "@/types/wavecredit";
import {
  INITIAL_DEMO_PROFILE,
  INITIAL_DEMO_TRANSACTIONS,
  INITIAL_JOURNEY_STEPS,
  INITIAL_REAL_PROFILE,
} from "@/data/demoData";
import { buildDemoSolanaTxId, generateSHA256 } from "@/lib/crypto";
import { calculateCashFlowSummary } from "@/lib/finance";

interface WaveCreditContextValue {
  environment: EnvironmentMode;
  setEnvironment: (mode: EnvironmentMode) => void;
  profile: BusinessProfile;
  updateProfile: (partial: Partial<BusinessProfile>) => void;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, "id" | "createdAt">) => void;
  addTransactionsBatch: (txs: Omit<Transaction, "id" | "createdAt">[]) => void;
  updateTransaction: (id: string, partial: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  statements: ImportedStatement[];
  registerStatement: (stmt: ImportedStatement) => void;
  journeySteps: JourneyStep[];
  toggleJourneyStep: (id: number) => void;
  completedTracks: string[];
  toggleTrackCompleted: (trackId: string) => void;
  reports: FinancialPassportReport[];
  generatePassportReport: (periodLabel: string) => Promise<FinancialPassportReport>;
  resetCurrentEnvironment: () => void;
  lastUpdatedLabel: string;
}

const WaveCreditContext = createContext<WaveCreditContextValue | undefined>(
  undefined
);

const STORAGE_KEY_PREFIX = "wavecredit_v1_";

function readStorageJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${STORAGE_KEY_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignora erro de cota ou modo privado
  }
}

const emptySubscribe = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function WaveCreditProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useIsHydrated();

  const [environmentState, setEnvironmentState] = useState<EnvironmentMode>(() => {
    const saved = readStorageJson<string>("env", "demo");
    return saved === "real" ? "real" : "demo";
  });

  const [demoProfile, setDemoProfile] = useState<BusinessProfile>(() =>
    readStorageJson<BusinessProfile>("demo_prof", INITIAL_DEMO_PROFILE)
  );

  const [realProfile, setRealProfile] = useState<BusinessProfile>(() =>
    readStorageJson<BusinessProfile>("real_prof", INITIAL_REAL_PROFILE)
  );

  const [demoTransactions, setDemoTransactions] = useState<Transaction[]>(() =>
    readStorageJson<Transaction[]>("demo_tx", INITIAL_DEMO_TRANSACTIONS)
  );

  const [realTransactions, setRealTransactions] = useState<Transaction[]>(() =>
    readStorageJson<Transaction[]>("real_tx", [])
  );

  const [statements, setStatements] = useState<ImportedStatement[]>(() =>
    readStorageJson<ImportedStatement[]>("statements", [])
  );

  const [journeySteps, setJourneySteps] = useState<JourneyStep[]>(() =>
    readStorageJson<JourneyStep[]>("journey", INITIAL_JOURNEY_STEPS)
  );

  const [completedTracks, setCompletedTracks] = useState<string[]>(() =>
    readStorageJson<string[]>("tracks", [])
  );

  const [reports, setReports] = useState<FinancialPassportReport[]>(() =>
    readStorageJson<FinancialPassportReport[]>("reports", [])
  );

  const [lastUpdatedLabel, setLastUpdatedLabel] = useState<string>("Atualizado agora");

  const touchTimestamp = useCallback(() => {
    const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLastUpdatedLabel(`Atualizado às ${now}`);
  }, []);

  const setEnvironment = useCallback(
    (mode: EnvironmentMode) => {
      setEnvironmentState(mode);
      writeStorageJson("env", mode);
      touchTimestamp();
    },
    [touchTimestamp]
  );

  const environment: EnvironmentMode = isHydrated ? environmentState : "demo";
  const profile = isHydrated
    ? environment === "demo"
      ? demoProfile
      : realProfile
    : INITIAL_DEMO_PROFILE;
  const transactions = useMemo(
    () => {
      if (!isHydrated) return INITIAL_DEMO_TRANSACTIONS;
      return environment === "demo" ? demoTransactions : realTransactions;
    },
    [isHydrated, environment, demoTransactions, realTransactions]
  );
  const visibleStatements = useMemo(
    () => (isHydrated ? statements : []),
    [isHydrated, statements]
  );
  const visibleJourneySteps = isHydrated ? journeySteps : INITIAL_JOURNEY_STEPS;
  const visibleCompletedTracks = useMemo(
    () => (isHydrated ? completedTracks : []),
    [isHydrated, completedTracks]
  );
  const visibleReports = useMemo(
    () => (isHydrated ? reports : []),
    [isHydrated, reports]
  );

  const updateProfile = useCallback(
    (partial: Partial<BusinessProfile>) => {
      if (environment === "demo") {
        setDemoProfile((prev) => {
          const next = { ...prev, ...partial };
          writeStorageJson("demo_prof", next);
          return next;
        });
      } else {
        setRealProfile((prev) => {
          const next = { ...prev, ...partial };
          writeStorageJson("real_prof", next);
          return next;
        });
      }
      touchTimestamp();
    },
    [environment, touchTimestamp]
  );

  const setCurrentTransactions = useCallback(
    (updater: (prev: Transaction[]) => Transaction[]) => {
      if (environment === "demo") {
        setDemoTransactions((prev) => {
          const next = updater(prev);
          writeStorageJson("demo_tx", next);
          return next;
        });
      } else {
        setRealTransactions((prev) => {
          const next = updater(prev);
          writeStorageJson("real_tx", next);
          return next;
        });
      }
      touchTimestamp();
    },
    [environment, touchTimestamp]
  );

  const addTransaction = useCallback(
    (tx: Omit<Transaction, "id" | "createdAt">) => {
      const newTx: Transaction = {
        ...tx,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setCurrentTransactions((prev) => [newTx, ...prev]);
    },
    [setCurrentTransactions]
  );

  const addTransactionsBatch = useCallback(
    (txs: Omit<Transaction, "id" | "createdAt">[]) => {
      const now = Date.now();
      const created: Transaction[] = txs.map((tx, idx) => ({
        ...tx,
        id: `tx-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date(now + idx).toISOString(),
      }));
      setCurrentTransactions((prev) => [...created, ...prev]);
    },
    [setCurrentTransactions]
  );

  const updateTransaction = useCallback(
    (id: string, partial: Partial<Transaction>) => {
      setCurrentTransactions((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...partial } : item))
      );
    },
    [setCurrentTransactions]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setCurrentTransactions((prev) => prev.filter((item) => item.id !== id));
    },
    [setCurrentTransactions]
  );

  const registerStatement = useCallback(
    (stmt: ImportedStatement) => {
      setStatements((prev) => {
        const next = [stmt, ...prev];
        writeStorageJson("statements", next);
        return next;
      });
      touchTimestamp();
    },
    [touchTimestamp]
  );

  const toggleJourneyStep = useCallback(
    (id: number) => {
      setJourneySteps((prev) => {
        const next = prev.map((step) =>
          step.id === id ? { ...step, completed: !step.completed } : step
        );
        writeStorageJson("journey", next);
        return next;
      });
      touchTimestamp();
    },
    [touchTimestamp]
  );

  const toggleTrackCompleted = useCallback(
    (trackId: string) => {
      setCompletedTracks((prev) => {
        const exists = prev.includes(trackId);
        const next = exists ? prev.filter((id) => id !== trackId) : [...prev, trackId];
        writeStorageJson("tracks", next);
        return next;
      });
      touchTimestamp();
    },
    [touchTimestamp]
  );

  const generatePassportReport = useCallback(
    async (periodLabel: string): Promise<FinancialPassportReport> => {
      const summary = calculateCashFlowSummary(transactions);
      const nextVersion = reports.length + 1;
      const generatedAt = new Date().toISOString();

      const canonicalPayload = JSON.stringify({
        platform: "WaveCredit",
        version: nextVersion,
        environment,
        periodLabel,
        businessName: profile.businessName,
        totalIncome: summary.totalIncome,
        totalExpense: summary.totalExpense,
        netResult: summary.periodBalance,
        generatedAt,
      });

      const sha256Hash = await generateSHA256(canonicalPayload);
      const solanaTxId = buildDemoSolanaTxId(sha256Hash);

      const report: FinancialPassportReport = {
        id: `rep-${Date.now()}`,
        version: nextVersion,
        generatedAt,
        periodLabel,
        totalIncome: summary.totalIncome,
        totalExpense: summary.totalExpense,
        netResult: summary.periodBalance,
        sha256Hash,
        solanaTxId,
        environment,
      };

      setReports((prev) => {
        const next = [report, ...prev];
        writeStorageJson("reports", next);
        return next;
      });
      touchTimestamp();
      return report;
    },
    [transactions, reports.length, environment, profile.businessName, touchTimestamp]
  );

  const resetCurrentEnvironment = useCallback(() => {
    if (environment === "demo") {
      setDemoTransactions(INITIAL_DEMO_TRANSACTIONS);
      setDemoProfile(INITIAL_DEMO_PROFILE);
      writeStorageJson("demo_tx", INITIAL_DEMO_TRANSACTIONS);
      writeStorageJson("demo_prof", INITIAL_DEMO_PROFILE);
    } else {
      setRealTransactions([]);
      setRealProfile(INITIAL_REAL_PROFILE);
      writeStorageJson("real_tx", []);
      writeStorageJson("real_prof", INITIAL_REAL_PROFILE);
    }
    touchTimestamp();
  }, [environment, touchTimestamp]);

  const value = useMemo<WaveCreditContextValue>(
    () => ({
      environment,
      setEnvironment,
      profile,
      updateProfile,
      transactions,
      addTransaction,
      addTransactionsBatch,
      updateTransaction,
      deleteTransaction,
      statements: visibleStatements,
      registerStatement,
      journeySteps: visibleJourneySteps,
      toggleJourneyStep,
      completedTracks: visibleCompletedTracks,
      toggleTrackCompleted,
      reports: visibleReports,
      generatePassportReport,
      resetCurrentEnvironment,
      lastUpdatedLabel,
    }),
    [
      environment,
      setEnvironment,
      profile,
      updateProfile,
      transactions,
      visibleStatements,
      visibleJourneySteps,
      visibleCompletedTracks,
      visibleReports,
      addTransaction,
      addTransactionsBatch,
      updateTransaction,
      deleteTransaction,
      registerStatement,
      toggleJourneyStep,
      toggleTrackCompleted,
      generatePassportReport,
      resetCurrentEnvironment,
      lastUpdatedLabel,
    ]
  );

  return (
    <WaveCreditContext.Provider value={value}>
      {children}
    </WaveCreditContext.Provider>
  );
}

export function useWaveCredit() {
  const ctx = useContext(WaveCreditContext);
  if (!ctx) {
    throw new Error("useWaveCredit deve ser usado dentro de WaveCreditProvider");
  }
  return ctx;
}