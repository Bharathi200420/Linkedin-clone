import React, { useState, useEffect, useCallback } from "react";
import { FlatList, StyleSheet, ActivityIndicator, View, Text, RefreshControl, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "../components/AppHeader";
import PostCard from "../components/PostCard";
import PostActionMenu from "../components/PostActionMenu";
import EditPostModal from "../components/EditPostModal";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";

function mapUser(row, prefix = "") {
  return {
    id: row[`${prefix}user_id`],
    name: row[`${prefix}full_name`],
    headline: row[`${prefix}headline`],
    image: row[`${prefix}profile_image`] ? `${API_HOST}${row[`${prefix}profile_image`]}` : null
  };
}

function mapPost(row) {
  const base = {
    id: row.id,
    content: row.content,
    image: row.media_url ? `${API_HOST}${row.media_url}` : null,
    time: new Date(row.created_at).toLocaleDateString(),
    likeCount: row.like_count, commentCount: row.comment_count, repostCount: row.repost_count,
    user: mapUser(row)
  };
  if (row.repost_of) {
    base.original = {
      content: row.original_content,
      image: row.original_media_url ? `${API_HOST}${row.original_media_url}` : null,
      user: {
        id: row.original_user_id, name: row.original_full_name, headline: row.original_headline,
        image: row.original_profile_image ? `${API_HOST}${row.original_profile_image}` : null
      }
    };
  }
  return base;
}

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [actionMenuVisible, setActionMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setError(null);
      const res = await client.get("/posts");
      setPosts(res.data.map(mapPost));
    } catch (err) { setError("Couldn't load the feed. Pull down to try again."); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);
  const onRefresh = () => { setRefreshing(true); fetchPosts(); };
  const openActionMenu = (post) => { setSelectedPost(post); setActionMenuVisible(true); };

  const handleEditSave = async (newContent) => {
    if (!selectedPost) return;
    try {
      setSaving(true);
      await client.put(`/posts/${selectedPost.id}`, { content: newContent });
      setPosts((prev) => prev.map((p) => (p.id === selectedPost.id ? { ...p, content: newContent } : p)));
      setEditModalVisible(false); setSelectedPost(null);
    } catch (err) { Alert.alert("Couldn't save changes", "Please try again."); } finally { setSaving(false); }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPost) return;
    try {
      setDeleting(true);
      await client.delete(`/posts/${selectedPost.id}`);
      setPosts((prev) => prev.filter((p) => p.id !== selectedPost.id));
      setDeleteModalVisible(false); setSelectedPost(null);
    } catch (err) { Alert.alert("Couldn't delete post", "Please try again."); } finally { setDeleting(false); }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AppHeader
        avatarUri={user?.profile_image ? `${API_HOST}${user.profile_image}` : null}
        onAvatarPress={() => navigation.navigate("Dashboard")}
        onSearchPress={() => navigation.navigate("Search")}
        onMessagesPress={() => navigation.navigate("Messages")}
        onSettingsPress={() => navigation.navigate("Settings")}
      />
      {loading ? <View style={styles.centerWrap}><ActivityIndicator color={colors.primary} size="large" /></View> :
       error ? <View style={styles.centerWrap}><Text style={styles.emptyText}>{error}</Text></View> : (
        <FlatList
          data={posts}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              isOwner={user && item.user.id === user.id}
              onOpenMenu={() => openActionMenu(item)}
              onPressUser={(userId) => navigation.navigate("PublicProfile", { userId })}
              onReposted={fetchPosts}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListEmptyComponent={<View style={styles.centerWrap}><Text style={styles.emptyText}>No posts yet. Be the first to share something.</Text></View>}
        />
      )}
      <PostActionMenu visible={actionMenuVisible} onClose={() => setActionMenuVisible(false)} onEdit={() => setEditModalVisible(true)} onDelete={() => setDeleteModalVisible(true)} />
      <EditPostModal visible={editModalVisible} initialContent={selectedPost?.content} saving={saving} onClose={() => { setEditModalVisible(false); setSelectedPost(null); }} onSave={handleEditSave} />
      <DeleteConfirmModal visible={deleteModalVisible} deleting={deleting} onClose={() => { setDeleteModalVisible(false); setSelectedPost(null); }} onConfirm={handleDeleteConfirm} />
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centerWrap: { alignItems: "center", marginTop: 80, paddingHorizontal: 30 },
  emptyText: { color: colors.textSecondary, fontSize: 13, textAlign: "center" }
});

