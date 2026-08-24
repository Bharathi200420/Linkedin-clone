import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

const GRID = [
  ["C","O","D","E","X"],
  ["A","P","P","L","Y"],
  ["T","E","A","M","S"],
  ["J","O","B","S","Q"],
  ["W","E","N","D","Z"]
];
const WORDS = ["CODE", "TEAM", "JOBS", "WEND"];

export default function WendGameScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [selecting, setSelecting] = useState([]);
  const [found, setFound] = useState([]);
  const [checking, setChecking] = useState(true);
  const [alreadyPlayed, setAlreadyPlayed] = useState(false);

  const checkStatus = useCallback(async () => {
    try {
      const res = await client.get("/puzzles/status");
      const mine = res.data.find((s) => s.id === "wend");
      if (mine?.playedToday) setAlreadyPlayed(true);
    } catch (err) {} finally { setChecking(false); }
  }, []);

  useEffect(() => { checkStatus(); }, [checkStatus]);

  const toggleCell = (r, c) => {
    if (alreadyPlayed) return;
    const key = `${r},${c}`;
    if (selecting.includes(key)) { setSelecting(selecting.filter((k) => k !== key)); return; }
    setSelecting([...selecting, key]);
  };

  const finish = async () => {
    try {
      const res = await client.post("/puzzles/wend/complete", { score: 100 });
      Alert.alert("All words found! ??", `Streak: ${res.data.streak} day${res.data.streak === 1 ? "" : "s"}.`, [{ text: "OK", onPress: () => navigation.goBack() }]);
    } catch (err) {
      if (err.response?.status === 409) Alert.alert("Already played", "You already completed today's Wend.", [{ text: "OK", onPress: () => navigation.goBack() }]);
      else Alert.alert("Couldn't save your result", "Please check your connection.");
    }
  };

  const checkSelection = () => {
    const letters = selecting.map((k) => { const [r, c] = k.split(",").map(Number); return GRID[r][c]; }).join("");
    const reversed = letters.split("").reverse().join("");
    const match = WORDS.find((w) => w === letters || w === reversed);
    if (match && !found.includes(match)) {
      const nextFound = [...found, match];
      setFound(nextFound);
      if (nextFound.length === WORDS.length) { finish(); return; }
      Alert.alert("Found!", `You found "${match}"`);
    } else if (!match) {
      Alert.alert("Not a word", "Try selecting letters that spell one of the hidden words.");
    }
    setSelecting([]);
  };

  if (checking) return <SafeAreaView style={styles.container}><ActivityIndicator color={colors.primary} style={{ marginTop: 100 }} /></SafeAreaView>;

  if (alreadyPlayed) {
    return (
      <SafeAreaView style={[styles.container, { alignItems: "center", justifyContent: "center", padding: 30 }]}>
        <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700", marginTop: 14 }}>Already played today</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 6, textAlign: "center" }}>Come back tomorrow for a new Wend.</Text>
        <TouchableOpacity style={styles.checkBtn} onPress={() => navigation.goBack()}><Text style={styles.checkText}>Back</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Wend</Text>
        <View style={{ width: 22 }} />
      </View>
      <Text style={styles.hint}>Find: {WORDS.join(", ")}</Text>
      <View style={styles.grid}>
        {GRID.map((row, r) => (
          <View key={r} style={{ flexDirection: "row" }}>
            {row.map((letter, c) => {
              const key = `${r},${c}`;
              return (
                <TouchableOpacity key={c} style={[styles.cell, selecting.includes(key) && styles.cellSelected]} onPress={() => toggleCell(r, c)}>
                  <Text style={styles.cellText}>{letter}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
      <TouchableOpacity style={styles.checkBtn} onPress={checkSelection}><Text style={styles.checkText}>Check selection</Text></TouchableOpacity>
      <Text style={styles.foundText}>Found: {found.join(", ") || "none yet"}</Text>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  hint: { color: colors.textSecondary, fontSize: 12, marginBottom: 10, textAlign: "center", paddingHorizontal: 20 },
  grid: { marginTop: 6 },
  cell: { width: 50, height: 50, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  cellSelected: { backgroundColor: colors.primary },
  cellText: { color: colors.text, fontWeight: "700", fontSize: 16 },
  checkBtn: { marginTop: 20, borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 30 },
  checkText: { color: colors.primaryLight, fontWeight: "700" },
  foundText: { color: colors.textSecondary, marginTop: 14, fontSize: 12 }
});
