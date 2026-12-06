import { Transaction } from "@/types/wavecredit";

export function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function calculateCashFlowSummary(transactions: Transaction[]) {
  const businessTx = transactions.filter(
    (t) => t.isBusiness && t.type !== "transfer"
  );

  const totalIncome = businessTx
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = businessTx
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const periodBalance = totalIncome - totalExpense;

  const fixedCategories = new Set(["contas_fixas", "impostos"]);
  const fixedCosts = businessTx
    .filter((t) => t.type === "expense" && fixedCategories.has(t.category))
    .reduce((acc, t) => acc + t.amount, 0);

  const variableCosts = totalExpense - fixedCosts;
  const personalMixedCount = transactions.filter((t) => !t.isBusiness).length;

  return {
    totalIncome,
    totalExpense,
    periodBalance,
    fixedCosts,
    variableCosts,
    personalMixedCount,
    transactionCount: businessTx.length,
  };
}

export interface SimulationInput {
  amount: number;
  monthlyRatePercent: number;
  months: number;
  graceMonths: number;
  extraFees: number;
}

export interface SimulationResult {
  monthlyInstallment: number;
  totalInstallments: number;
  totalPaid: number;
  totalInterest: number;
  estimatedTotalCost: number;
}

/**
 * Simulação pelo Sistema Price (parcelas fixas) para fins educativos e de planejamento.
 * Não substitui o CET oficial da instituição financeira.
 */
export function simulateLoanPrice(input: SimulationInput): SimulationResult {
  const { amount, monthlyRatePercent, months, extraFees } = input;
  if (amount <= 0 || months <= 0) {
    return {
      monthlyInstallment: 0,
      totalInstallments: 0,
      totalPaid: 0,
      totalInterest: 0,
      estimatedTotalCost: 0,
    };
  }

  const i = monthlyRatePercent / 100;
  const principalWithFees = amount + extraFees;

  let monthlyInstallment = 0;
  if (i === 0) {
    monthlyInstallment = principalWithFees / months;
  } else {
    const factor = Math.pow(1 + i, months);
    monthlyInstallment = (principalWithFees * (i * factor)) / (factor - 1);
  }

  const totalPaid = monthlyInstallment * months;
  const totalInterest = totalPaid - principalWithFees;

  return {
    monthlyInstallment,
    totalInstallments: months,
    totalPaid,
    totalInterest,
    estimatedTotalCost: totalPaid,
  };
}