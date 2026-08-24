import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Image, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LeaderboardScreen({ route, navigation }) {
  const { gameId, gameName } = route.params;
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const res = await client.get(`/puzzles/${gameId}/leaderboard`); setRows(res.data); }
    catch (err) {} finally { setLoading(false); }
  }, [gameId]);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>{gameName} · Today's leaderboard</Text>
        <View style={{ width: 22 }} />
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList
          data={rows}
          keyExtractor={(item, idx) => String(item.user_id) + idx}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.emptyText}>No one in your network has played today yet.</Text>}
          renderItem={({ item, index }) => (
            <View style={[styles.row, item.user_id === user.id && styles.rowMe]}>
              <Text style={styles.rank}>#{index + 1}</Text>
              {item.profile_image ? <Image source={{ uri: `${API_HOST}${item.profile_image}` }} style={styles.avatar} /> :
                <View style={styles.avatar}><Ionicons name="person" size={18} color={colors.textSecondary} /></View>}
              <Text style={styles.name}>{item.full_name}{item.user_id === user.id ? " (You)" : ""}</Text>
              <Text style={styles.score}>{item.score}</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 15, fontWeight: "700", flex: 1, marginHorizontal: 10 },
  emptyText: { color: colors.textSecondary, textAlign: "center", marginTop: 30 },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 8, gap: 10 },
  rowMe: { borderWidth: 1, borderColor: colors.primary },
  rank: { color: colors.textSecondary, fontWeight: "700", width: 28 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  name: { color: colors.text, fontWeight: "600", flex: 1 },
  score: { color: colors.primaryLight, fontWeight: "700" }
});
