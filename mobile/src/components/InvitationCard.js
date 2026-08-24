import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

export default function InvitationCard({ invitation, onAccept, onReject }) {
  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={24} color={colors.textSecondary} />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.name}>{invitation.full_name}</Text>
        <Text style={styles.headline} numberOfLines={1}>{invitation.headline || "wants to connect"}</Text>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.acceptBtn} onPress={() => onAccept(invitation)}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.rejectBtn} onPress={() => onReject(invitation)}>
            <Text style={styles.rejectText}>Ignore</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  name: { color: colors.text, fontWeight: "600", fontSize: 14 },
  headline: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  acceptBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 16 },
  acceptText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  rejectBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 16 },
  rejectText: { color: colors.text, fontSize: 12, fontWeight: "700" }
});
