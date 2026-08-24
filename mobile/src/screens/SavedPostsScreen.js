import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";

export default function SavedPostsScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const res = await client.get("/saved-posts/me"); setPosts(res.data); }
    catch (err) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const unsave = async (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try { await client.delete(`/saved-posts/${postId}`); } catch (err) {}
  };

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator color={colors.primary} style={{ marginTop: 60 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {posts.length === 0 ? (
        <View style={styles.emptyWrap}><Ionicons name="bookmark-outline" size={40} color={colors.textSecondary} /><Text style={styles.emptyText}>No saved posts yet</Text></View>
      ) : (
        <FlatList data={posts} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: 16 }} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.full_name}</Text>
            {!!item.content && <Text style={styles.content} numberOfLines={4}>{item.content}</Text>}
            {item.media_url && <Image source={{ uri: `${API_HOST}${item.media_url}` }} style={styles.image} resizeMode="cover" />}
            <TouchableOpacity style={styles.unsaveBtn} onPress={() => unsave(item.id)}>
              <Ionicons name="bookmark" size={14} color={colors.primaryLight} />
              <Text style={styles.unsaveText}>Saved · tap to remove</Text>
            </TouchableOpacity>
          </View>
        )} />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  emptyWrap: { alignItems: "center", marginTop: 60, paddingHorizontal: 30 },
  emptyText: { color: colors.text, fontSize: 15, fontWeight: "700", marginTop: 12 },
  card: { backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 10 },
  name: { color: colors.text, fontWeight: "700", fontSize: 14 },
  content: { color: colors.text, fontSize: 13, marginTop: 6, lineHeight: 18 },
  image: { width: "100%", height: 180, borderRadius: 8, marginTop: 8 },
  unsaveBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  unsaveText: { color: colors.primaryLight, fontSize: 12, fontWeight: "600" }
});
