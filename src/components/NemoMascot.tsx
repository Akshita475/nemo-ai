import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";
import { Sparkles } from "lucide-react-native";

interface NemoMascotProps {
  mood: "happy" | "alert" | "thinking";
  message: string;
  tip: string;
}

export function NemoMascot({ mood, message, tip }: NemoMascotProps) {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  const accentColor =
    mood === "alert" ? "#F87171" : mood === "thinking" ? "#38BDF8" : "#34D399";

  return (
    <View style={[styles.card, { borderColor: accentColor }]}>
      <View style={styles.topRow}>
        <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
          <Svg width={56} height={56} viewBox="0 0 64 64">
            {/* Nemo AI Glowing Body */}
            <Circle cx="32" cy="32" r="26" fill="#FB923C" />
            {/* White Clownfish Stripes */}
            <Path
              d="M21 10 C25 22, 25 42, 21 54"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d="M44 12 C40 24, 40 40, 44 52"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Side Fin */}
            <Ellipse cx="52" cy="34" rx="7" ry="10" fill="#F97316" />
            {/* Eyes */}
            <Circle cx="28" cy="27" r="3.5" fill="#0F172A" />
            <Circle cx="37" cy="27" r="3.5" fill="#0F172A" />
            <Circle cx="29" cy="26" r="1.2" fill="#FFFFFF" />
            <Circle cx="38" cy="26" r="1.2" fill="#FFFFFF" />
            {/* Expression Mouth */}
            {mood === "happy" && (
              <Path
                d="M28 36 Q32.5 41 37 36"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {mood === "alert" && (
              <Circle cx="32.5" cy="38" r="3" fill="#0F172A" />
            )}
            {mood === "thinking" && (
              <Path
                d="M29 37 L36 37"
                stroke="#0F172A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
          </Svg>
        </Animated.View>

        <View style={styles.messageBox}>
          <View style={styles.badgeRow}>
            <Sparkles size={14} color={accentColor} />
            <Text style={[styles.badgeText, { color: accentColor }]}>
              NEMO AI COMPANION
            </Text>
          </View>
          <Text style={styles.messageText}>{message}</Text>
        </View>
      </View>

      <View style={styles.tipBox}>
        <Text style={styles.tipText}>💡 {tip}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1E293B",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.2,
    marginBottom: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  messageBox: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  messageText: {
    color: "#F8FAFC",
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: "500",
  },
  tipBox: {
    marginTop: 10,
    backgroundColor: "#0F172A",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  tipText: {
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 17,
  },
});