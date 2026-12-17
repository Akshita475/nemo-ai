import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { ArrowRight, Mic, Sparkles, Wallet } from "lucide-react-native";

interface OnboardingScreenProps {
  onComplete: (data: {
    userName: string;
    monthlyIncome: number;
    monthlyBudgetLimit: number;
  }) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [userName, setUserName] = useState("");
  const [income, setIncome] = useState("");
  const [budget, setBudget] = useState("");
  const [voiceNote, setVoiceNote] = useState("");
  const [error, setError] = useState("");

  const applyVoiceSetup = () => {
    const text = voiceNote.trim();
    if (!text) return;

    const numbers = text.replace(/,/g, "").match(/\d+/g);
    const nameMatch = text.match(/(?:i am|i'm|name is|myself)\s+([a-zA-Z]+)/i);

    if (nameMatch?.[1]) {
      const formatted =
        nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1);
      setUserName(formatted);
    }
    if (numbers && numbers.length >= 1) {
      setIncome(numbers[0]);
    }
    if (numbers && numbers.length >= 2) {
      setBudget(numbers[1]);
    } else if (numbers && numbers.length === 1) {
      setBudget(String(Math.round(Number(numbers[0]) * 0.65)));
    }
    setError("");
  };

  const handleStart = () => {
    const parsedIncome = parseFloat(income) || 0;
    const parsedBudget = parseFloat(budget) || 0;

    if (!userName.trim()) {
      setError("Please enter your name so Nemo can greet you.");
      return;
    }
    if (parsedIncome <= 0) {
      setError("Please enter a valid monthly income.");
      return;
    }

    onComplete({
      userName: userName.trim(),
      monthlyIncome: parsedIncome,
      monthlyBudgetLimit:
        parsedBudget > 0 ? parsedBudget : Math.round(parsedIncome * 0.7),
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerBadge}>
          <Sparkles size={15} color="#FB923C" />
          <Text style={styles.headerBadgeText}>NEMO AI FINANCE</Text>
        </View>

        <Text style={styles.title}>Meet Nemo, your personal money copilot.</Text>
        <Text style={styles.subtitle}>
          Set up your profile via quick voice-style prompt or manual entry below.
        </Text>

        {/* Voice / Natural Language Quick Fill */}
        <View style={styles.voiceCard}>
          <View style={styles.voiceHeader}>
            <Mic size={16} color="#38BDF8" />
            <Text style={styles.voiceTitle}>Voice / Prompt Quick Setup</Text>
          </View>
          <TextInput
            style={styles.voiceInput}
            placeholder='e.g. "I am Akshita, income 55000, budget 32000"'
            placeholderTextColor="#64748B"
            value={voiceNote}
            onChangeText={setVoiceNote}
          />
          <TouchableOpacity style={styles.voiceBtn} onPress={applyVoiceSetup}>
            <Text style={styles.voiceBtnText}>Auto-Fill from Prompt</Text>
          </TouchableOpacity>
        </View>

        {/* Manual Form */}
        <View style={styles.formCard}>
          <View style={styles.formHeader}>
            <Wallet size={16} color="#34D399" />
            <Text style={styles.formTitle}>Financial Baseline</Text>
          </View>

          <Text style={styles.label}>Your Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your name"
            placeholderTextColor="#64748B"
            value={userName}
            onChangeText={setUserName}
          />

          <Text style={styles.label}>Monthly Income (₹)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 55000"
            placeholderTextColor="#64748B"
            keyboardType="numeric"
            value={income}
            onChangeText={setIncome}
          />

          <Text style={styles.label}>Monthly Spending Budget (₹)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 32000"
            placeholderTextColor="#64748B"
            keyboardType="numeric"
            value={budget}
            onChangeText={setBudget}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity style={styles.primaryBtn} onPress={handleStart}>
            <Text style={styles.primaryBtnText}>Launch Nemo Dashboard</Text>
            <ArrowRight size={18} color="#0F172A" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  scrollContent: {
    padding: 20,
    paddingTop: 54,
    paddingBottom: 40,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "#1E293B",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  headerBadgeText: {
    color: "#FB923C",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 33,
    marginBottom: 8,
  },
  subtitle: {
    color: "#94A3B8",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  voiceCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 16,
  },
  voiceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  voiceTitle: {
    color: "#38BDF8",
    fontSize: 13,
    fontWeight: "700",
  },
  voiceInput: {
    backgroundColor: "#0F172A",
    color: "#F8FAFC",
    borderRadius: 10,
    padding: 11,
    fontSize: 13,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 10,
  },
  voiceBtn: {
    backgroundColor: "#0284C7",
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: "center",
  },
  voiceBtnText: {
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "700",
  },
  formCard: {
    backgroundColor: "#1E293B",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#334155",
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  formTitle: {
    color: "#34D399",
    fontSize: 13,
    fontWeight: "700",
  },
  label: {
    color: "#CBD5E1",
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#0F172A",
    color: "#F8FAFC",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#334155",
    marginBottom: 14,
  },
  errorText: {
    color: "#F87171",
    fontSize: 12.5,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: "#34D399",
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  primaryBtnText: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "800",
  },
});