import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function DashboardScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [stats, setStats] = useState({ profileViews: 0, postImpressions: 0 });

  useEffect(() => {
    if (!user) return;
    client.get(`/users/${user.id}/stats`).then((res) => setStats(res.data)).catch(() => {});
  }, [user]);

  const avatarUri = user?.profile_image ? `${API_HOST}${user.profile_image}` : null;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.closeRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="close" size={24} color={colors.text} /></TouchableOpacity>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.topRow} onPress={() => navigation.navigate("Profile")}>
          <View style={styles.avatar}>{avatarUri ? <Image source={{ uri: avatarUri }} style={styles.avatarImg} /> : <Ionicons name="person" size={30} color={colors.textSecondary} />}</View>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.name}>{user?.full_name}</Text>
            {!!user?.headline && <Text style={styles.headline} numberOfLines={2}>{user.headline}</Text>}
            {!!user?.location && <Text style={styles.meta}>{user.location}</Text>}
          </View>
        </TouchableOpacity>

        <View style={styles.menuList}>
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate("Profile")}><Ionicons name="eye-outline" size={20} color={colors.primaryLight} /><Text style={styles.menuLabel}>{stats.profileViews} profile viewers</Text></TouchableOpacity>
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate("Profile")}><Ionicons name="bar-chart-outline" size={20} color={colors.primaryLight} /><Text style={styles.menuLabel}>{stats.postImpressions} post impressions</Text></TouchableOpacity>
        </View>

        <View style={[styles.menuList, { marginTop: 10 }]}>
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate("PuzzleGames")}><Ionicons name="extension-puzzle-outline" size={20} color={colors.text} /><Text style={styles.menuLabel}>Puzzle games</Text><Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={{ marginLeft: "auto" }} /></TouchableOpacity>
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate("SavedPosts")}><Ionicons name="bookmark-outline" size={20} color={colors.text} /><Text style={styles.menuLabel}>Saved posts</Text><Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={{ marginLeft: "auto" }} /></TouchableOpacity>
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate("Groups")}><Ionicons name="people-outline" size={20} color={colors.text} /><Text style={styles.menuLabel}>Groups</Text><Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={{ marginLeft: "auto" }} /></TouchableOpacity>
          <TouchableOpacity style={styles.menuRow} onPress={() => navigation.navigate("Settings")}><Ionicons name="settings-outline" size={20} color={colors.text} /><Text style={styles.menuLabel}>Settings & privacy</Text><Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={{ marginLeft: "auto" }} /></TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.premiumCard} onPress={() => Alert.alert("Premium", "Premium plans coming soon.")}><Ionicons name="star" size={20} color="#F2C94C" /><Text style={styles.premiumText}>Try Premium for ₹0</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  closeRow: { paddingHorizontal: 16, paddingVertical: 10 },
  topRow: { flexDirection: "row", alignItems: "flex-start", padding: 16, borderBottomWidth: 8, borderBottomColor: colors.surface },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarImg: { width: 64, height: 64, borderRadius: 32 },
  name: { color: colors.text, fontSize: 19, fontWeight: "700" },
  headline: { color: colors.text, fontSize: 13, marginTop: 4 },
  meta: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  menuList: { backgroundColor: colors.surface },
  menuRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, gap: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLabel: { color: colors.text, fontSize: 14, fontWeight: "600" },
  premiumCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#3D2E00", marginTop: 10, padding: 16 },
  premiumText: { color: colors.text, fontSize: 14, fontWeight: "700" }
});