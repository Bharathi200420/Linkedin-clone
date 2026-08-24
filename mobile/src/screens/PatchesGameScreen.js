import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

const TARGET = [
  [0,1,1,0],
  [1,1,1,1],
  [1,1,1,1],
  [0,1,1,0]
];

export default function PatchesGameScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [grid, setGrid] = useState(TARGET.map((row) => row.map(() => 0)));
  const [checking, setChecking] = useState(true);
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await client.get("/puzzles/status");
      const mine = res.data.find((s) => s.id === "patches");
      if (mine?.playedToday) setAlreadyPlayed(true);
    } catch (err) {} finally { setChecking(false); }
  }, []);

  useEffect(() => { checkStatus(); }, [checkStatus]);

  const toggle = (r, c) => {
    if (alreadyPlayed) return;
    const next = grid.map((row) => [...row]);
    next[r][c] = next[r][c] ? 0 : 1;
    setGrid(next);
  };

  const checkWin = async () => {
    const solved = grid.every((row, r) => row.every((v, c) => v === TARGET[r][c]));
    if (!solved) { Alert.alert("Not yet", "Keep filling to match the target shape."); return; }
    try {
      const res = await client.post("/puzzles/patches/complete", { score: 100 });
      Alert.alert("Solved! ??", `Streak: ${res.data.streak} day${res.data.streak === 1 ? "" : "s"}.`, [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (err) {
      if (err.response?.status === 409) Alert.alert("Already played", "You already completed today's Patches.", [{ text: "OK", onPress: () => navigation.goBack() }]);
      else Alert.alert("Couldn't save your result", "Please check your connection.");
    }
  };

  if (checking) return <SafeAreaView style={styles.container}><ActivityIndicator color={colors.primary} style={{ marginTop: 100 }} /></SafeAreaView>;

  if (alreadyPlayed) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center", justifyContent: "center", padding: 30 }]}>
        <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700", marginTop: 14 }}>Already played today</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 6, textAlign: "center" }}>Come back tomorrow for a new Patches.</Text>
        <TouchableOpacity style={styles.checkBtn} onPress={() => navigation.goBack()}><Text style={styles.checkText}>Back</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Patches</Text>
        <View style={{ width: 22 }} />
      </View>
      <Text style={styles.hint}>Tap cells to fill in the diamond pattern.</Text>
      <View style={styles.grid}>
        {grid.map((row, r) => (
          <View key={r} style={{ flexDirection: "row" }}>
            {row.map((val, c) => (
              <TouchableOpacity key={c} style={[styles.cell, val === 1 && styles.cellFilled]} onPress={() => toggle(r, c)} />
            ))}
          </View>
        ))}
      </View>
      <TouchableOpacity style={styles.checkBtn} onPress={checkWin}><Text style={styles.checkText}>Check pattern</Text></TouchableOpacity>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  hint: { color: colors.textSecondary, fontSize: 12, marginBottom: 14 },
  grid: { marginTop: 6 },
  cell: { width: 60, height: 60, borderWidth: 1, borderColor: colors.border },
  cellFilled: { backgroundColor: colors.primary },
  checkBtn: { marginTop: 26, borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 30 },
  checkText: { color: colors.primaryLight, fontWeight: "700" }
});
