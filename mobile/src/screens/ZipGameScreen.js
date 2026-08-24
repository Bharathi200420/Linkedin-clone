import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

const SIZE = 5;
const NUMBERS = { "0,0": 1, "2,2": 2, "4,0": 3, "4,4": 4, "0,4": 5 };

export default function ZipGameScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [path, setPath] = useState([]);
  const [nextNumber, setNextNumber] = useState(1);
  const [checking, setChecking] = useState(true);
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await client.get("/puzzles/status");
      const mine = res.data.find((s) => s.id === "zip");
      if (mine?.playedToday) setAlreadyPlayed(true);
    } catch (err) {} finally { setChecking(false); }
  }, []);

  useEffect(() => { checkStatus(); }, [checkStatus]);

  const isAdjacent = (a, b) => {
    if (!a) return true;
    const [r1, c1] = a.split(",").map(Number);
    const [r2, c2] = b.split(",").map(Number);
    return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
  };

  const finish = async () => {
    try {
      const res = await client.post("/puzzles/zip/complete", { score: 100 });
      Alert.alert("Solved! ??", `Streak: ${res.data.streak} day${res.data.streak === 1 ? "" : "s"}.`, [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (err) {
      if (err.response?.status === 409) Alert.alert("Already played", "You already completed today's Zip.", [{ text: "OK", onPress: () => navigation.goBack() }]);
      else Alert.alert("Couldn't save your result", "Please check your connection.");
    }
  };

  const tapCell = (key) => {
    if (alreadyPlayed) return;
    const last = path[path.length - 1];
    if (path.includes(key)) return;
    if (!isAdjacent(last, key)) { Alert.alert("Not adjacent", "You can only move to a touching cell."); return; }
    const num = NUMBERS[key];
    if (num && num !== nextNumber) { Alert.alert("Wrong order", `You need to reach ${nextNumber} next.`); return; }
    setPath([...path, key]);
    if (num) setNextNumber(num + 1);
    if (num === 5) finish();
  };

  const reset = () => { setPath([]); setNextNumber(1); };

  if (checking) return <SafeAreaView style={styles.container}><ActivityIndicator color={colors.primary} style={{ marginTop: 100 }} /></SafeAreaView>;

  if (alreadyPlayed) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center", justifyContent: "center", padding: 30 }]}>
        <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700", marginTop: 14 }}>Already played today</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 6, textAlign: "center" }}>Come back tomorrow for a new Zip.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}><Text style={styles.backText}>Back</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Zip</Text>
        <TouchableOpacity onPress={reset}><Ionicons name="refresh" size={20} color={colors.text} /></TouchableOpacity>
      </View>
      <Text style={styles.hint}>Tap adjacent cells to connect 1 ? 5 in order.</Text>
      <View style={styles.grid}>
        {Array.from({ length: SIZE }).map((_, r) => (
          <View key={r} style={{ flexDirection: "row" }}>
            {Array.from({ length: SIZE }).map((_, c) => {
              const key = `${r},${c}`;
              const inPath = path.includes(key);
              return (
                <TouchableOpacity key={c} style={[styles.cell, inPath && styles.cellInPath]} onPress={() => tapCell(key)}>
                  {NUMBERS[key] && <Text style={styles.cellNumber}>{NUMBERS[key]}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  hint: { color: colors.textSecondary, fontSize: 12, marginBottom: 10 },
  grid: { marginTop: 10 },
  cell: { width: 54, height: 54, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  cellInPath: { backgroundColor: colors.primary },
  cellNumber: { color: colors.text, fontWeight: "700", fontSize: 16 },
  backBtn: { marginTop: 20, borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 30 },
  backText: { color: colors.primaryLight, fontWeight: "700" }
});
