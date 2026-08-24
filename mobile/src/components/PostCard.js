import React, { useState } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, Share, Alert } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import CommentsModal from "./CommentsModal";
import client from "../api/client";

export default function PostCard({ post, isOwner, onOpenMenu, onPressUser, onReposted }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [repostCount, setRepostCount] = useState(post.repostCount);
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [reposting, setReposting] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savingPost, setSavingPost] = useState(false);

  const isRepost = !!post.original;

  const toggleLike = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    if (post.id) client.post(`/posts/${post.id}/like`).catch(() => {});
  };

  const handleRepost = async () => {
    if (reposting) return;
    setReposting(true);
    try {
      await client.post(`/posts/${post.id}/repost`);
      setRepostCount(repostCount + 1);
      Alert.alert("Reposted", "This post now appears in your activity and the feed.");
      onReposted?.();
    } catch (err) {
      const msg = err.response?.data?.message;
      Alert.alert(msg === "You already reposted this" ? "Already reposted" : "Couldn't repost", msg || "Please try again.");
    } finally { setReposting(false); }
  };

  const handleSend = async () => {
    try { await Share.share({ message: `${post.user.name} on LinkedIn: ${post.content}` }); }
    catch (err) { Alert.alert("Couldn't share", "Please try again."); }
  };

  const toggleSave = async () => {
    if (savingPost || !post.id) return;
    setSavingPost(true);
    try {
      if (saved) { await client.delete(`/saved-posts/${post.id}`); setSaved(false); }
      else { await client.post("/saved-posts", { post_id: post.id }); setSaved(true); }
    } catch (err) { Alert.alert("Couldn't update saved posts", "Please try again."); } finally { setSavingPost(false); }
  };

  const displayContent = isRepost ? post.original.content : post.content;
  const displayImage = isRepost ? post.original.image : post.image;
  const displayUser = isRepost ? post.original.user : post.user;

  return (
    <View style={styles.card}>
      {isRepost && (
        <View style={styles.repostBanner}>
          <MaterialCommunityIcons name="repeat" size={14} color={colors.textSecondary} />
          <Text style={styles.repostBannerText}>{post.user.name} reposted this</Text>
        </View>
      )}

      <View style={styles.authorRow}>
        <TouchableOpacity onPress={() => onPressUser?.(displayUser.id)} style={styles.authorTouchable}>
          {displayUser.image ? <Image source={{ uri: displayUser.image }} style={styles.avatarSmall} /> :
            <View style={styles.avatarSmall}><Ionicons name="person" size={20} color={colors.textSecondary} /></View>}
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.authorName}>{displayUser.name}</Text>
            <Text style={styles.headline} numberOfLines={1}>{displayUser.headline}</Text>
            <Text style={styles.time}>{post.time}</Text>
          </View>
        </TouchableOpacity>
        {isOwner && !isRepost && (
          <TouchableOpacity onPress={onOpenMenu}><Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} /></TouchableOpacity>
        )}
      </View>

      {!!displayContent && <Text style={styles.content}>{displayContent}</Text>}

      {displayImage && !imageFailed ? (
        <Image source={{ uri: displayImage }} style={styles.postImage} resizeMode="cover" onError={() => setImageFailed(true)} />
      ) : displayImage && imageFailed ? (
        <View style={styles.imageFallback}><Ionicons name="image-outline" size={28} color={colors.textSecondary} /><Text style={styles.imageFallbackText}>Image couldn't load</Text></View>
      ) : null}

      {!isRepost && (
        <>
          <TouchableOpacity style={styles.statsRow} onPress={() => setCommentsVisible(true)}>
            <View style={styles.likeCountRow}>
              <View style={styles.likeCountIcon}>
                <Ionicons name="thumbs-up" size={10} color="#fff" />
              </View>
              <Text style={styles.statsText}>{likeCount}</Text>
            </View>
            <Text style={styles.statsText}>{commentCount} comments · {repostCount} reposts</Text>
          </TouchableOpacity>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={toggleLike}>
              <View style={liked ? styles.likeIconActive : styles.likeIconInactive}>
                <Ionicons name="thumbs-up" size={13} color={liked ? "#fff" : colors.textSecondary} />
              </View>
              <Text style={[styles.actionText, liked && { color: colors.primary }]}>Like</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setCommentsVisible(true)}>
              <Ionicons name="chatbubble-outline" size={19} color={colors.textSecondary} />
              <Text style={styles.actionText}>Comment</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleRepost} disabled={reposting}>
              <MaterialCommunityIcons name="repeat" size={20} color={colors.textSecondary} />
              <Text style={styles.actionText}>Repost</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleSend}>
              <Ionicons name="paper-plane-outline" size={19} color={colors.textSecondary} />
              <Text style={styles.actionText}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={toggleSave}>
              <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={19} color={saved ? colors.primary : colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <CommentsModal
            visible={commentsVisible}
            postId={post.id}
            onClose={() => setCommentsVisible(false)}
            onCommentAdded={() => setCommentCount((c) => c + 1)}
          />
        </>
      )}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: { backgroundColor: colors.surface, marginTop: 8, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  repostBanner: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  repostBannerText: { color: colors.textSecondary, fontSize: 11, fontWeight: "600" },
  authorRow: { flexDirection: "row", alignItems: "flex-start" },
  authorTouchable: { flexDirection: "row", flex: 1 },
  avatarSmall: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  authorName: { color: colors.text, fontWeight: "600", fontSize: 14 },
  headline: { color: colors.textSecondary, fontSize: 12, marginTop: 1 },
  time: { color: colors.textSecondary, fontSize: 11, marginTop: 1 },
  content: { color: colors.text, fontSize: 14, marginTop: 10, lineHeight: 19 },
  postImage: { width: "100%", height: 220, borderRadius: 8, marginTop: 10 },
  imageFallback: { width: "100%", height: 120, borderRadius: 8, marginTop: 10, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  imageFallbackText: { color: colors.textSecondary, fontSize: 12, marginTop: 6 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  statsText: { color: colors.textSecondary, fontSize: 12 },
  likeCountRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  likeCountIcon: { width: 16, height: 16, borderRadius: 8, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  actionsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8, alignItems: "center" },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  likeIconActive: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  likeIconInactive: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  actionText: { color: colors.textSecondary, fontSize: 12, marginLeft: 4 }
});