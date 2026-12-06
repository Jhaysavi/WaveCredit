export type DataOrigin = "informed" | "extracted" | "estimated";
export type EnvironmentMode = "demo" | "real";
export type TransactionType = "income" | "expense" | "transfer";

export type TransactionCategory =
  | "venda"
  | "servico"
  | "outros_recebimentos"
  | "mercadorias"
  | "fornecedores"
  | "contas_fixas"
  | "despesas_variaveis"
  | "impostos"
  | "transporte"
  | "pessoal_misturado"
  | "transferencia_propria"
  | "outros_gastos";

export type PaymentMethod =
  | "pix"
  | "dinheiro"
  | "cartao_debito"
  | "cartao_credito"
  | "boleto"
  | "transferencia";

export interface Transaction {
  id: string;
  description: string;
  amount: number; // sempre positivo; o sinal é definido por `type`
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: TransactionCategory;
  paymentMethod: PaymentMethod;
  notes?: string;
  origin: DataOrigin;
  isBusiness: boolean;
  statementId?: string;
  createdAt: string;
}

export interface ImportedStatement {
  id: string;
  fileName: string;
  fileType: "CSV" | "OFX" | "PDF";
  uploadedAt: string;
  totalRecords: number;
  status: "pending_review" | "confirmed" | "discarded";
}

export interface JourneyStep {
  id: number;
  title: string;
  description: string;
  whyWeAsk: string;
  completed: boolean;
  href: string;
}

export interface CreditOpportunity {
  id: string;
  name: string;
  institution: string;
  audience: string;
  criteria: string[];
  minAmount: number;
  maxAmount: number;
  monthlyRateMin: number;
  monthlyRateMax: number;
  cetInfo: string;
  termMonthsMax: number;
  gracePeriodMonths: number;
  guarantees: string;
  documents: string[];
  officialUrl: string;
  sourceDate: string;
  compatibility:
    | "compatible"
    | "potentially_compatible"
    | "incompatible"
    | "insufficient_data";
  compatibilityReason: string;
}

export interface FinancialPassportReport {
  id: string;
  version: number;
  generatedAt: string;
  periodLabel: string;
  totalIncome: number;
  totalExpense: number;
  netResult: number;
  sha256Hash: string;
  solanaTxId?: string;
  environment: EnvironmentMode;
}

export interface BusinessProfile {
  ownerName: string;
  businessName: string;
  segment: string;
  formalization: "MEI" | "Autônoma" | "ME" | "Informal";
  monthsActive: number;
  informedBankBalance: number; // saldo bancário informado pela usuária (distinto do calculado)
}