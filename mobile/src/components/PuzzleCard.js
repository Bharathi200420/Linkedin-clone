import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

export default function PuzzleCard({ puzzle }) {
  return (
    <View style={styles.card}>
      <View style={[styles.icon, { backgroundColor: puzzle.color }]}>
        <Ionicons name="apps" size={20} color="#000" />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.name}>{puzzle.name}</Text>
        <Text style={styles.tagline} numberOfLines={1}>{puzzle.tagline}</Text>
        <Text style={styles.players}>{puzzle.players} connections played</Text>
      </View>
      <TouchableOpacity style={styles.solveBtn}>
        <Text style={styles.solveText}>Solve</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center"
  },
  name: { color: colors.text, fontWeight: "600", fontSize: 14 },
  tagline: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  players: { color: colors.textSecondary, fontSize: 11, marginTop: 2 },
  solveBtn: {
    borderWidth: 1,
    borderColor: colors.primaryLight,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14
  },
  solveText: { color: colors.primaryLight, fontSize: 12, fontWeight: "600" }
});
