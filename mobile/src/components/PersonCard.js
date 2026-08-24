import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";

export default function PersonCard({ person, onConnected, onPress }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [dismissed, setDismissed] = useState(false);
  const [status, setStatus] = useState("none");
  const [loading, setLoading] = useState(false);

  if (dismissed) return null;

  const handleConnect = async () => {
    if (status !== "none" || loading) return;
    setLoading(true);
    try {
      await client.post("/connections/request", { target_user_id: person.id });
      setStatus("pending_sent");
      onConnected?.();
    } catch (err) {
      if (err.response?.status === 409) setStatus("pending_sent");
      else Alert.alert("Couldn't send request", err.response?.data?.message || "Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={() => onPress?.(person.id)}>
      <TouchableOpacity style={styles.closeBtn} onPress={(e) => { e.stopPropagation(); setDismissed(true); }}>
        <Ionicons name="close" size={16} color={colors.textSecondary} />
      </TouchableOpacity>

      {person.profile_image ? <Image source={{ uri: `${API_HOST}${person.profile_image}` }} style={styles.avatar} /> :
        <View style={styles.avatar}><Ionicons name="person" size={28} color={colors.textSecondary} /></View>}

      <Text style={styles.name} numberOfLines={1}>{person.full_name}</Text>
      <Text style={styles.headline} numberOfLines={2}>{person.headline || "LinkedIn member"}</Text>

      <TouchableOpacity
        style={[styles.connectBtn, status !== "none" && styles.connectedBtn]}
        onPress={(e) => { e.stopPropagation(); handleConnect(); }}
        disabled={status !== "none" || loading}
      >
        <Text style={[styles.connectText, status !== "none" && styles.connectedText]}>{loading ? "..." : status === "pending_sent" ? "Pending" : "Connect"}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: { width: 150, backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginRight: 10, alignItems: "center" },
  closeBtn: { alignSelf: "flex-end", padding: 2 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center", marginTop: 4 },
  name: { color: colors.text, fontWeight: "600", fontSize: 13, marginTop: 8, textAlign: "center" },
  headline: { color: colors.textSecondary, fontSize: 11, marginTop: 4, textAlign: "center", minHeight: 30 },
  connectBtn: { borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 18, marginTop: 10 },
  connectedBtn: { backgroundColor: colors.surfaceLight, borderColor: colors.border },
  connectText: { color: colors.primaryLight, fontSize: 12, fontWeight: "600" },
  connectedText: { color: colors.textSecondary }
});
