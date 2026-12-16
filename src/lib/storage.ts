import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserFinanceState } from "../types/finance";

const STORAGE_KEY = "@nemo_ai_finance_v1";

export const DEFAULT_FINANCE_STATE: UserFinanceState = {
  onboardingComplete: false,
  userName: "",
  monthlyIncome: 0,
  monthlyBudgetLimit: 0,
  transactions: [],
  savingsGoals: [
    {
      id: "goal-1",
      name: "Emergency Fund",
      targetAmount: 50000,
      savedAmount: 12000,
    },
  ],
};

export async function loadFinanceState(): Promise<UserFinanceState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_FINANCE_STATE;
    return { ...DEFAULT_FINANCE_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_FINANCE_STATE;
  }
}

export async function saveFinanceState(state: UserFinanceState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getFinanceSummary(state: UserFinanceState) {
  const totalIncome = state.transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = state.transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const effectiveIncome = Math.max(state.monthlyIncome, totalIncome);
  const netBalance = effectiveIncome - totalExpenses;
  const budgetUsedPercent =
    state.monthlyBudgetLimit > 0
      ? Math.min(100, Math.round((totalExpenses / state.monthlyBudgetLimit) * 100))
      : 0;

  return {
    totalIncome: effectiveIncome,
    totalExpenses,
    netBalance,
    budgetUsedPercent,
  };
}