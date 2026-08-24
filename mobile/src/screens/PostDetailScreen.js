import React, { useState, useEffect, useCallback } from "react";
import { View, ScrollView, ActivityIndicator, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import PostCard from "../components/PostCard";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";

function mapPost(row) {
  const base = {
    id: row.id, content: row.content,
    image: row.media_url ? `${API_HOST}${row.media_url}` : null,
    time: new Date(row.created_at).toLocaleDateString(),
    likeCount: row.like_count, commentCount: row.comment_count, repostCount: row.repost_count,
    user: { id: row.user_id, name: row.full_name, headline: row.headline, image: row.profile_image ? `${API_HOST}${row.profile_image}` : null }
  };
  if (row.repost_of) {
    base.original = {
      content: row.original_content, image: row.original_media_url ? `${API_HOST}${row.original_media_url}` : null,
      user: { id: row.original_user_id, name: row.original_full_name, headline: row.original_headline, image: row.original_profile_image ? `${API_HOST}${row.original_profile_image}` : null }
    };
  }
  return base;
}

export default function PostDetailScreen({ route, navigation }) {
  const { postId } = route.params;
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const res = await client.get(`/posts/${postId}`); setPost(mapPost(res.data)); }
    catch (err) { console.log(err.message); } finally { setLoading(false); }
  }, [postId]);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Post</Text>
        <View style={{ width: 22 }} />
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : !post ? (
        <Text style={styles.emptyText}>Post not found.</Text>
      ) : (
        <ScrollView>
          <PostCard post={post} isOwner={user && post.user.id === user.id} onPressUser={(uid) => navigation.navigate("PublicProfile", { userId: uid })} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  emptyText: { color: colors.textSecondary, textAlign: "center", marginTop: 40 }
});
