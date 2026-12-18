import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { DashboardScreen } from "./src/components/DashboardScreen";
import { OnboardingScreen } from "./src/components/OnboardingScreen";
import {
  DEFAULT_FINANCE_STATE,
  loadFinanceState,
  saveFinanceState,
} from "./src/lib/storage";
import { UserFinanceState } from "./src/types/finance";

export default function App() {
  const [state, setState] = useState<UserFinanceState>(DEFAULT_FINANCE_STATE);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    loadFinanceState()
      .then((saved) => {
        if (active) {
          setState(saved);
        }
      })
      .catch((err: unknown) => {
        console.warn("Failed to load finance state:", err);
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const persistState = async (updated: UserFinanceState) => {
    setState(updated);
    try {
      await saveFinanceState(updated);
    } catch (err: unknown) {
      console.warn("Failed to save finance state:", err);
    }
  };

  const handleOnboardingComplete = (data: {
    userName: string;
    monthlyIncome: number;
    monthlyBudgetLimit: number;
  }) => {
    void persistState({
      ...state,
      onboardingComplete: true,
      userName: data.userName,
      monthlyIncome: data.monthlyIncome,
      monthlyBudgetLimit: data.monthlyBudgetLimit,
    });
  };

  const handleUpdateState = (updated: UserFinanceState) => {
    void persistState(updated);
  };

  const handleResetProfile = () => {
    void persistState({
      ...state,
      onboardingComplete: false,
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#34D399" />
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {state.onboardingComplete ? (
        <DashboardScreen
          state={state}
          onUpdateState={handleUpdateState}
          onResetProfile={handleResetProfile}
        />
      ) : (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
  },
});