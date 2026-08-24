import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

const GAMES = [
  { id: "zip", name: "Zip", tagline: "Move through the grid.", screen: "ZipGame", color: "#F5793A" },
  { id: "wend", name: "Wend", tagline: "Wander the grid to find every word.", screen: "WendGame", color: "#F2C94C" },
  { id: "patches", name: "Patches", tagline: "Fit every shape into the grid.", screen: "PatchesGame", color: "#EB5757" },
  { id: "sudoku", name: "Mini Sudoku", tagline: "Handcrafted brain teaser.", screen: "SudokuGame", color: "#27AE60" }
];

export default function PuzzleGamesScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [status, setStatus] = useState({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await client.get("/puzzles/status");
      const map = {};
      res.data.forEach((s) => { map[s.id] = s; });
      setStatus(map);
    } catch (err) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { const unsub = navigation.addListener("focus", load); return unsub; }, [navigation, load]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Puzzle Games</Text>
        <View style={{ width: 22 }} />
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {GAMES.map((g) => {
            const s = status[g.id];
            const played = s?.playedToday;
            return (
              <View key={g.id} style={styles.card}>
                <View style={[styles.icon, { backgroundColor: g.color }]}><Ionicons name="apps" size={22} color="#000" /></View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.name}>{g.name}</Text>
                  <Text style={styles.tagline}>{played ? `Played today · Score ${s.score} · ?? ${s?.streak || 0} day streak` : (s?.streak ? `?? ${s.streak} day streak · ${g.tagline}` : g.tagline)}</Text>
                  <TouchableOpacity onPress={() => navigation.navigate("Leaderboard", { gameId: g.id, gameName: g.name })}>
                    <Text style={styles.leaderboardLink}>View leaderboard</Text>
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={[styles.solveBtn, played && styles.solveBtnDisabled]}
                  onPress={() => !played && navigation.navigate(g.screen)}
                  disabled={played}
                >
                  <Text style={[styles.solveText, played && styles.solveTextDisabled]}>{played ? "Played" : "Solve"}</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 10, padding: 14, marginBottom: 12 },
  icon: { width: 46, height: 46, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  name: { color: colors.text, fontWeight: "700", fontSize: 15 },
  tagline: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  leaderboardLink: { color: colors.primaryLight, fontSize: 11, fontWeight: "600", marginTop: 6 },
  solveBtn: { borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 16 },
  solveBtnDisabled: { borderColor: colors.border },
  solveText: { color: colors.primaryLight, fontSize: 12, fontWeight: "700" },
  solveTextDisabled: { color: colors.textSecondary }
});

