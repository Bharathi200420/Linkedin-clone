import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

export default function CelebrationCard({ item }) {
  const [sent, setSent] = useState(false);
  const label = item.type === "birthday" ? "Happy belated birthday!" : "Congratulate";
  const icon = item.type === "birthday" ? "gift-outline" : "paper-plane-outline";

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={24} color={colors.textSecondary} />
        </View>
        <Text style={styles.text}>
          <Text style={styles.name}>{item.name} </Text>
          {item.text.replace(item.name, "").trim()}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.actionBtn, sent && styles.sentBtn]}
        onPress={() => setSent(true)}
        disabled={sent}
      >
        <Ionicons name={icon} size={14} color={sent ? colors.textSecondary : colors.primaryLight} />
        <Text style={[styles.actionText, sent && { color: colors.textSecondary }]}>
          {sent ? "Sent" : label}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10
  },
  row: { flexDirection: "row", alignItems: "flex-start" },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceLight,
    alignItems: "center",
    justifyContent: "center"
  },
  text: { color: colors.text, fontSize: 13, marginLeft: 10, flex: 1, lineHeight: 18 },
  name: { fontWeight: "600" },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: colors.primaryLight,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginTop: 10,
    marginLeft: 50,
    gap: 6
  },
  sentBtn: { borderColor: colors.border },
  actionText: { color: colors.primaryLight, fontSize: 12, fontWeight: "600", marginLeft: 4 }
});
