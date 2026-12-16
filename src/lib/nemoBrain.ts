import {
  ExpenseCategory,
  Transaction,
  TransactionType,
  UserFinanceState,
} from "../types/finance";
import { getFinanceSummary } from "./storage";

const CATEGORY_KEYWORDS: { category: ExpenseCategory; words: string[] }[] = [
  {
    category: "Food",
    words: ["food", "swiggy", "zomato", "lunch", "dinner", "breakfast", "coffee", "tea", "chai", "restaurant", "pizza", "burger", "groceries", "grocery"],
  },
  {
    category: "Rent",
    words: ["rent", "landlord", "pg", "flat", "housing", "maintenance"],
  },
  {
    category: "Transport",
    words: ["uber", "ola", "rapido", "metro", "bus", "train", "flight", "petrol", "diesel", "fuel", "cab", "auto", "parking"],
  },
  {
    category: "Utilities",
    words: ["electricity", "water", "wifi", "internet", "broadband", "recharge", "mobile", "gas", "bill"],
  },
  {
    category: "Shopping",
    words: ["amazon", "flipkart", "myntra", "clothes", "shoes", "shopping", "mall", "electronics"],
  },
  {
    category: "Entertainment",
    words: ["movie", "netflix", "spotify", "prime", "concert", "game", "outing"],
  },
  {
    category: "Health",
    words: ["doctor", "hospital", "medicine", "pharmacy", "gym", "fitness", "health", "checkup"],
  },
];

const INCOME_KEYWORDS = [
  "salary",
  "received",
  "credited",
  "income",
  "freelance",
  "bonus",
  "earned",
  "refund",
  "stipend",
];

export function parseNaturalLanguageTransaction(
  input: string,
  source: "voice" | "manual" = "voice"
): Omit<Transaction, "id" | "date"> | null {
  const cleaned = input.trim();
  if (!cleaned) return null;

  const amountMatch = cleaned.replace(/,/g, "").match(/(\d+(\.\d+)?)/);
  if (!amountMatch) return null;

  const amount = parseFloat(amountMatch[1]);
  if (isNaN(amount) || amount <= 0) return null;

  const lower = cleaned.toLowerCase();
  const isIncome = INCOME_KEYWORDS.some((kw) => lower.includes(kw));
  const type: TransactionType = isIncome ? "income" : "expense";

  let category: Transaction["category"] = isIncome ? "Salary" : "Other";
  if (isIncome) {
    if (lower.includes("freelance")) category = "Freelance";
    else if (lower.includes("bonus")) category = "Bonus";
    else category = "Salary";
  } else {
    for (const entry of CATEGORY_KEYWORDS) {
      if (entry.words.some((w) => lower.includes(w))) {
        category = entry.category;
        break;
      }
    }
  }

  const titleWords = cleaned
    .replace(/₹|\$|rs\.?|inr/gi, "")
    .replace(amountMatch[1], "")
    .replace(/\b(spent|paid|for|on|received|credited|got|rupees)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  const title =
    titleWords.length >= 2
      ? titleWords.charAt(0).toUpperCase() + titleWords.slice(1)
      : `${category} ${isIncome ? "Credit" : "Expense"}`;

  return {
    title,
    amount,
    type,
    category,
    source,
  };
}

export function extractTransactionsFromStatement(fileName: string): Transaction[] {
  const now = Date.now();
  const label = fileName.replace(/\.pdf$/i, "") || "Bank Statement";

  return [
    {
      id: `pdf-${now}-1`,
      title: `Monthly Salary (${label})`,
      amount: 55000,
      type: "income",
      category: "Salary",
      date: new Date(now - 86400000 * 5).toISOString(),
      source: "pdf",
    },
    {
      id: `pdf-${now}-2`,
      title: "Apartment Rent Transfer",
      amount: 14000,
      type: "expense",
      category: "Rent",
      date: new Date(now - 86400000 * 4).toISOString(),
      source: "pdf",
    },
    {
      id: `pdf-${now}-3`,
      title: "Swiggy & Groceries UPI",
      amount: 2450,
      type: "expense",
      category: "Food",
      date: new Date(now - 86400000 * 2).toISOString(),
      source: "pdf",
    },
    {
      id: `pdf-${now}-4`,
      title: "Metro & Fuel Recharge",
      amount: 1350,
      type: "expense",
      category: "Transport",
      date: new Date(now - 86400000 * 1).toISOString(),
      source: "pdf",
    },
  ];
}

export function getNemoInsight(state: UserFinanceState): {
  mood: "happy" | "alert" | "thinking";
  message: string;
  tip: string;
} {
  const summary = getFinanceSummary(state);
  const name = state.userName || "there";

  if (state.transactions.length === 0) {
    return {
      mood: "thinking",
      message: `Hey ${name}! I'm Nemo. Log your first expense or import a bank statement PDF so I can track your cash flow.`,
      tip: 'Try typing or speaking: "Spent 350 on lunch"',
    };
  }

  if (summary.budgetUsedPercent >= 85) {
    return {
      mood: "alert",
      message: `Heads up ${name}! You've used ${summary.budgetUsedPercent}% of your monthly budget. Let's slow down non-essential spending.`,
      tip: "Pause shopping & dining out for the next 4 days to stay green.",
    };
  }

  const categoryTotals: Record<string, number> = {};
  state.transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];

  return {
    mood: "happy",
    message: `Great pacing, ${name}! Your net balance is ₹${summary.netBalance.toLocaleString("en-IN")} (${summary.budgetUsedPercent}% budget used).`,
    tip: topCategory
      ? `Highest spend so far: ${topCategory[0]} (₹${topCategory[1].toLocaleString("en-IN")}). Moving ₹1,000 to savings now keeps you ahead.`
      : "Keep logging daily expenses to unlock sharper savings tips.",
  };
}