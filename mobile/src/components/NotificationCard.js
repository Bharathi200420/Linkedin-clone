import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";

const iconFor = (type) => {
  switch (type) {
    case "like": return { name: "thumbs-up", color: "#0A66C2", bg: "#0A2540" };
    case "comment": return { name: "chatbubble", color: "#57C7A6", bg: "#0F2E27" };
    case "connection": return { name: "people", color: "#BB6BD9", bg: "#2A1B33" };
    case "repost": return { name: "repeat", color: "#F2994A", bg: "#332619" };
    case "job": return { name: "briefcase", color: "#fff", bg: "#F2994A" };
    default: return { name: "notifications", color: "#fff", bg: "#555" };
  }
};

export default function NotificationCard({ item, onPress }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const icon = iconFor(item.type);
  const isJob = item.type === "job";

  return (
    <TouchableOpacity style={[styles.card, !item.read && styles.unreadCard]} onPress={() => onPress?.(item)} activeOpacity={0.7}>
      {!item.read && <View style={styles.unreadDot} />}

      {isJob ? (
        <View style={[styles.squareIcon, { backgroundColor: icon.bg }]}>
          <Ionicons name={icon.name} size={20} color={icon.color} />
        </View>
      ) : (
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}><Ionicons name="person" size={20} color={colors.textSecondary} /></View>
          <View style={[styles.badge, { backgroundColor: icon.bg }]}><Ionicons name={icon.name} size={11} color={icon.color} /></View>
        </View>
      )}

      <View style={styles.textCol}>
        <View style={styles.topRow}>
          <Text style={styles.text} numberOfLines={3}>
            <Text style={styles.name}>{item.name}</Text> {item.text}
          </Text>
          <View style={styles.rightCol}>
            <Text style={styles.time}>{item.time}</Text>
            <Ionicons name="ellipsis-vertical" size={14} color={colors.textSecondary} style={{ marginTop: 6 }} />
          </View>
        </View>

        {isJob && (
          <TouchableOpacity style={styles.jobBtn}>
            <Text style={styles.jobBtnText}>View</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 14, position: "relative" },
  unreadCard: { backgroundColor: "#0B1F33" },
  unreadDot: { position: "absolute", left: 6, top: 20, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary },
  squareIcon: { width: 44, height: 44, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  avatarWrap: { width: 46, height: 46 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", bottom: -2, right: -2, width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: colors.background },
  textCol: { flex: 1, marginLeft: 12 },
  topRow: { flexDirection: "row", justifyContent: "space-between" },
  text: { color: colors.text, fontSize: 13, lineHeight: 18, flex: 1, marginRight: 8 },
  name: { fontWeight: "700" },
  rightCol: { alignItems: "flex-end" },
  time: { color: colors.textSecondary, fontSize: 11 },
  jobBtn: { alignSelf: "flex-start", borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 14, paddingVertical: 5, paddingHorizontal: 14, marginTop: 8 },
  jobBtnText: { color: colors.primaryLight, fontSize: 12, fontWeight: "600" }
});
