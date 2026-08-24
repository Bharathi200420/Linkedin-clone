import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import AppHeader from "../components/AppHeader";
import NotificationCard from "../components/NotificationCard";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";

const FILTERS = [
  { id: "all", label: "All" }, { id: "job", label: "Jobs" },
  { id: "mine", label: "My posts" }, { id: "mention", label: "Mentions" }
];

function mapNotification(row) {
  return {
    id: row.id, type: row.type, name: row.from_name || "Someone", text: row.message || "",
    time: new Date(row.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    read: !!row.is_read, image: row.from_image || null, postId: row.post_id, fromUserId: row.from_user_id
  };
}

export default function NotificationsScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const { refresh: refreshBadge } = useNotifications();
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setError(null);
      const res = await client.get("/notifications/me");
      setNotifications(res.data.map(mapNotification));
    } catch (err) { setError("Couldn't load notifications. Pull down to try again."); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { if (user) fetchNotifications(); }, [user, fetchNotifications]);
  useEffect(() => { refreshBadge(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchNotifications(); };

  const handlePress = async (item) => {
    if (!item.read) {
      setNotifications((prev) => prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
      try { await client.patch(`/notifications/${item.id}/read`); } catch (err) {}
      refreshBadge();
    }
    if ((item.type === "like" || item.type === "comment" || item.type === "repost") && item.postId) {
      navigation.navigate("PostDetail", { postId: item.postId });
    } else if (item.type === "connection" && item.fromUserId) {
      navigation.navigate("PublicProfile", { userId: item.fromUserId });
    } else if (item.type === "job") {
      navigation.navigate("MainTabs", { screen: "Jobs" });
    }
  };

  const filtered =
    activeFilter === "all" ? notifications :
    activeFilter === "job" ? notifications.filter((n) => n.type === "job") :
    activeFilter === "mine" ? notifications.filter((n) => ["like", "comment", "repost"].includes(n.type)) :
    notifications.filter((n) => n.type === "connection");

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AppHeader
        avatarUri={user?.profile_image ? `${API_HOST}${user.profile_image}` : null}
        onAvatarPress={() => navigation.navigate("Dashboard")}
        onSearchPress={() => navigation.navigate("Search")}
        onSettingsPress={() => navigation.navigate("Settings")}
        onMessagesPress={() => navigation.navigate("Messages")}
      />
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity key={f.id} style={[styles.filterChip, activeFilter === f.id && styles.filterChipActive]} onPress={() => setActiveFilter(f.id)}>
            <Text style={[styles.filterText, activeFilter === f.id && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <View style={styles.centerWrap}><ActivityIndicator color={colors.primary} size="large" /></View> :
       error ? <View style={styles.centerWrap}><Text style={styles.emptyText}>{error}</Text></View> : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <NotificationCard item={item} onPress={handlePress} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListEmptyComponent={<View style={styles.centerWrap}><Text style={styles.emptyText}>Nothing here yet</Text></View>}
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filterRow: { flexDirection: "row", paddingHorizontal: 16, gap: 8, marginBottom: 4, paddingBottom: 10 },
  filterChip: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  filterChipActive: { backgroundColor: "#0EA37B", borderColor: "#0EA37B" },
  filterText: { color: colors.textSecondary, fontSize: 12, fontWeight: "600" },
  filterTextActive: { color: "#fff" },
  centerWrap: { alignItems: "center", marginTop: 80, paddingHorizontal: 30 },
  emptyText: { color: colors.textSecondary, marginTop: 10, fontSize: 13, textAlign: "center" }
});
