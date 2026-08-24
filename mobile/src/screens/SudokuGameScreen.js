import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

const SOLUTION = [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
const PUZZLE  = [[1,0,0,4],[0,4,0,0],[0,0,4,0],[4,0,0,1]];

export default function SudokuGameScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [grid, setGrid] = useState(PUZZLE.map((row) => [...row]));
  const [selected, setSelected] = useState(null);
  const [checking, setChecking] = useState(true);
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await client.get("/puzzles/status");
      const mine = res.data.find((s) => s.id === "sudoku");
      if (mine?.playedToday) setAlreadyPlayed(true);
    } catch (err) {} finally { setChecking(false); }
  }, []);

  useEffect(() => { checkStatus(); }, [checkStatus]);

  const placeNumber = (n) => {
    if (!selected || alreadyPlayed) return;
    const [r, c] = selected;
    if (PUZZLE[r][c] !== 0) return;
    const next = grid.map((row) => [...row]);
    next[r][c] = n;
    setGrid(next);
  };

  const checkWin = async () => {
    const solved = grid.every((row, r) => row.every((v, c) => v === SOLUTION[r][c]));
    if (!solved) { Alert.alert("Not quite", "Some cells don't match yet. Keep trying."); return; }
    try {
      const res = await client.post("/puzzles/sudoku/complete", { score: 100 });
      Alert.alert("Solved! ??", `Streak: ${res.data.streak} day${res.data.streak === 1 ? "" : "s"}. Come back tomorrow for a new puzzle.`, [
        { text: "OK", onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      if (err.response?.status === 409) {
        Alert.alert("Already played", "You already completed today's Mini Sudoku.", [{ text: "OK", onPress: () => navigation.goBack() }]);
      } else {
        Alert.alert("Couldn't save your result", "Please check your connection.");
      }
    }
  };

  if (checking) return <SafeAreaView style={styles.container}><ActivityIndicator color={colors.primary} style={{ marginTop: 100 }} /></SafeAreaView>;

  if (alreadyPlayed) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center", justifyContent: "center", padding: 30 }]}>
        <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700", marginTop: 14 }}>Already played today</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 6, textAlign: "center" }}>Come back tomorrow for a new Mini Sudoku.</Text>
        <TouchableOpacity style={styles.checkBtn} onPress={() => navigation.goBack()}><Text style={styles.checkText}>Back</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Mini Sudoku</Text>
        <View style={{ width: 22 }} />
      </View>
      <View style={styles.grid}>
        {grid.map((row, r) => (
          <View key={r} style={{ flexDirection: "row" }}>
            {row.map((val, c) => (
              <TouchableOpacity
                key={c}
                style={[styles.cell, selected?.[0] === r && selected?.[1] === c && styles.cellSelected, PUZZLE[r][c] !== 0 && styles.cellFixed]}
                onPress={() => PUZZLE[r][c] === 0 && setSelected([r, c])}
              >
                <Text style={styles.cellText}>{val || ""}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
      <View style={styles.numberRow}>
        {[1,2,3,4].map((n) => (
          <TouchableOpacity key={n} style={styles.numberBtn} onPress={() => placeNumber(n)}>
            <Text style={styles.numberText}>{n}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.checkBtn} onPress={checkWin}><Text style={styles.checkText}>Check solution</Text></TouchableOpacity>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  grid: { marginTop: 20 },
  cell: { width: 60, height: 60, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  cellSelected: { backgroundColor: colors.surfaceLight },
  cellFixed: { backgroundColor: colors.surface },
  cellText: { color: colors.text, fontSize: 20, fontWeight: "700" },
  numberRow: { flexDirection: "row", gap: 14, marginTop: 30 },
  numberBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  numberText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  checkBtn: { marginTop: 30, borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 30 },
  checkText: { color: colors.primaryLight, fontWeight: "700" }
});
