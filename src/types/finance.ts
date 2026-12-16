export type TransactionType = "income" | "expense";

export type ExpenseCategory =
  | "Food"
  | "Rent"
  | "Transport"
  | "Utilities"
  | "Shopping"
  | "Entertainment"
  | "Health"
  | "Other";

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: ExpenseCategory | "Salary" | "Freelance" | "Bonus";
  date: string; // ISO string
  source?: "manual" | "voice" | "pdf";
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline?: string;
}

export interface UserFinanceState {
  onboardingComplete: boolean;
  userName: string;
  monthlyIncome: number;
  monthlyBudgetLimit: number;
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
}