import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Mic,
  PiggyBank,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react-native";
import { Transaction, UserFinanceState } from "../types/finance";
import { getFinanceSummary } from "../lib/storage";
import {
  extractTransactionsFromStatement,
  getNemoInsight,
  parseNaturalLanguageTransaction,
} from "../lib/nemoBrain";
import { NemoMascot } from "./NemoMascot";

interface DashboardScreenProps {
  state: UserFinanceState;
  onUpdateState: (next: UserFinanceState) => void;
  onResetProfile: () => void;
}

const QUICK_PROMPTS = [
  "Spent 280 on Swiggy",
  "Uber cab 190",
  "Freelance received 4500",
];

export function DashboardScreen({
  state,
  onUpdateState,
  onResetProfile,
}: DashboardScreenProps) {
  const [promptText, setPromptText] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const summary = getFinanceSummary(state);
  const insight = getNemoInsight(state);

  const handleAddFromPrompt = (rawInput?: string) => {
    const textToParse = (rawInput ?? promptText).trim();
    if (!textToParse) return;

    const parsed = parseNaturalLanguageTransaction(textToParse, "voice");
    if (!parsed) {
      setStatusMsg('Include an amount, e.g. "Spent 300 on lunch"');
      return;
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      ...parsed,
      date: new Date().toISOString(),
    };

    onUpdateState({
      ...state,
      transactions: [newTx, ...state.transactions],
    });

    if (!rawInput) setPromptText("");
    setStatusMsg(
      `Logged ${newTx.type === "income" ? "+" : "-"}₹${newTx.amount.toLocaleString("en-IN")} (${newTx.category})`
    );
  };

  const handleImportPdf = () => {
    const imported = extractTransactionsFromStatement("Bank_Statement_Dec.pdf");
    onUpdateState({
      ...state,
      transactions: [...imported, ...state.transactions],
    });
    setStatusMsg(`Imported ${imported.length} transactions from PDF statement`);
  };

  const handleDeleteTx = (id: string) => {
    onUpdateState({
      ...state,
      transactions: state.transactions.filter((t) => t.id !== id),
    });
  };

  const handleBoostSavings = (goalId: string) => {
    onUpdateState({
      ...state,
      savingsGoals: state.savingsGoals.map((g) =>
        g.id === goalId
          ? { ...g, savedAmount: Math.min(g.targetAmount, g.savedAmount + 1000) }
          : g
      ),
    });
    setStatusMsg("Added ₹1,000 toward your savings goal!");
  };

  const budgetBarColor =
    summary.budgetUsedPercent >= 85
      ? "#F87171"
      : summary.budgetUsedPercent >= 60
      ? "#FBBF24"
      : "#34D399";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.greeting}>Hi, {state.userName || "Friend"}</Text>
          <Text style={styles.subGreeting}>Nemo AI Financial Copilot</Text>
        </View>
        <TouchableOpacity style={styles.resetBtn} onPress={onResetProfile}>
          <RotateCcw size={15} color="#94A3B8" />
          <Text style={styles.resetBtnText}>Setup</Text>
        </TouchableOpacity>
      </View>

      {/* Nemo AI Companion Card */}
      <NemoMascot
        mood={insight.mood}
        message={insight.message}
        tip={insight.tip}
      />

      {/* Balance & Budget Overview */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>NET AVAILABLE BALANCE</Text>
        <Text style={styles.balanceValue}>
          ₹{summary.netBalance.toLocaleString("en-IN")}
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <View style={styles.statLabelRow}>
              <ArrowDownLeft size={14} color="#34D399" />
              <Text style={styles.statLabel}>Income</Text>
            </View>
            <Text style={[styles.statValue, { color: "#34D399" }]}>
              ₹{summary.totalIncome.toLocaleString("en-IN")}
            </Text>
          </View>

          <View style={styles.statBox}>
            <View style={styles.statLabelRow}>
              <ArrowUpRight size={14} color="#F87171" />
              <Text style={styles.statLabel}>Expenses</Text>
            </View>
            <Text style={[styles.statValue, { color: "#F87171" }]}>
              ₹{summary.totalExpenses.toLocaleString("en-IN")}
            </Text>
          </View>
        </View>

        <View style={styles.budgetSection}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetTitle}>Monthly Budget Used</Text>
            <Text style={[styles.budgetPercent, { color: budgetBarColor }]}>
              {summary.budgetUsedPercent}% of ₹
              {state.monthlyBudgetLimit.toLocaleString("en-IN")}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${summary.budgetUsedPercent}%`,
                  backgroundColor: budgetBarColor,
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Voice / Natural Language Logger & PDF Import */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Mic size={16} color="#38BDF8" />
          <Text style={styles.sectionTitle}>Quick Voice / Text Log</Text>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.promptInput}
            placeholder='e.g. "Spent 450 on dinner"'
            placeholderTextColor="#64748B"
            value={promptText}
            onChangeText={setPromptText}
          />
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => handleAddFromPrompt()}
          >
            <Plus size={18} color="#0F172A" />
          </TouchableOpacity>
        </View>

        <View style={styles.chipsRow}>
          {QUICK_PROMPTS.map((chip) => (
            <TouchableOpacity
              key={chip}
              style={styles.chip}
              onPress={() => handleAddFromPrompt(chip)}
            >
              <Text style={styles.chipText}>+ {chip}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.pdfBtn} onPress={handleImportPdf}>
          <FileText size={15} color="#F8FAFC" />
          <Text style={styles.pdfBtnText}>
            Import Bank Statement (PDF Demo)
          </Text>
        </TouchableOpacity>

        {statusMsg ? <Text style={styles.statusText}>{statusMsg}</Text> : null}
      </View>

      {/* Savings Goals */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <PiggyBank size={16} color="#FB923C" />
          <Text style={styles.sectionTitle}>Savings Goals</Text>
        </View>

        {state.savingsGoals.map((goal) => {
          const pct = Math.min(
            100,
            Math.round((goal.savedAmount / goal.targetAmount) * 100)
          );
          return (
            <View key={goal.id} style={styles.goalItem}>
              <View style={styles.goalTop}>
                <View>
                  <Text style={styles.goalName}>{goal.name}</Text>
                  <Text style={styles.goalNumbers}>
                    ₹{goal.savedAmount.toLocaleString("en-IN")} / ₹
                    {goal.targetAmount.toLocaleString("en-IN")} ({pct}%)
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.boostBtn}
                  onPress={() => handleBoostSavings(goal.id)}
                >
                  <Text style={styles.boostBtnText}>+ ₹1,000</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${pct}%`, backgroundColor: "#FB923C" },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>

      {/* Recent Transactions */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>
          Recent Activity ({state.transactions.length})
        </Text>

        {state.transactions.length === 0 ? (
          <Text style={styles.emptyText}>
            No transactions logged yet. Use the quick prompt or PDF import above!
          </Text>
        ) : (
          state.transactions.map((tx) => {
            const isIncome = tx.type === "income";
            return (
              <View key={tx.id} style={styles.txRow}>
                <View style={styles.txInfo}>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txMeta}>
                    {tx.category} • {(tx.source || "manual").toUpperCase()}
                  </Text>
                </View>
                <View style={styles.txRight}>
                  <Text
                    style={[
                      styles.txAmount,
                      { color: isIncome ? "#34D399" : "#F87171" },
                    ]}
                  >
                    {isIncome ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                  </Text>
                  <TouchableOpacity onPress={() => handleDeleteTx(tx.id)}>
                    <Trash2 size={15} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  scrollContent: {
    padding: 18,
    paddingTop: 50,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  greeting: {
    color: "#F8FAFC",
    fontSize: 22,
    fontWeight: "800",
  },
  subGreeting: {
    color: "#94A3B8",
    fontSize: 12.5,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#1E293B",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#334155",
  },
  resetBtnText: {
    color: "#CBD5E1",
    fontSize: 12,
    fontWeight: "600",
  },
  balanceCard: {
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 16,
  },
  balanceLabel: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  balanceValue: {
    color: "#F8FAFC",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 4,
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#0F172A",
    borderRadius: 12,
    padding: 11,
  },
  statLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  statLabel: {
    color: "#94A3B8",
    fontSize: 12,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  budgetSection: {
    marginTop: 2,
  },
  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  budgetTitle: {
    color: "#CBD5E1",
    fontSize: 12,
    fontWeight: "600",
  },
  budgetPercent: {
    fontSize: 12,
    fontWeight: "700",
  },
  progressTrack: {
    height: 8,
    backgroundColor: "#0F172A",
    borderRadius: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
  },
  sectionCard: {
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 10,
  },
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "700",
  },
  inputRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  promptInput: {
    flex: 1,
    backgroundColor: "#0F172A",
    color: "#F8FAFC",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    borderWidth: 1,
    borderColor: "#334155",
  },
  addBtn: {
    backgroundColor: "#34D399",
    width: 44,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: "#0F172A",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#334155",
  },
  chipText: {
    color: "#38BDF8",
    fontSize: 11.5,
    fontWeight: "600",
  },
  pdfBtn: {
    backgroundColor: "#334155",
    borderRadius: 10,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },
  pdfBtnText: {
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "700",
  },
  statusText: {
    color: "#34D399",
    fontSize: 12,
    marginTop: 8,
    fontWeight: "600",
  },
  goalItem: {
    marginTop: 4,
  },
  goalTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  goalName: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
  },
  goalNumbers: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 2,
  },
  boostBtn: {
    backgroundColor: "#0F172A",
    borderWidth: 1,
    borderColor: "#FB923C",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  boostBtnText: {
    color: "#FB923C",
    fontSize: 12,
    fontWeight: "700",
  },
  emptyText: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  txRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#334155",
  },
  txInfo: {
    flex: 1,
    paddingRight: 8,
  },
  txTitle: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "600",
  },
  txMeta: {
    color: "#94A3B8",
    fontSize: 11.5,
    marginTop: 2,
  },
  txRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: "700",
  },
});