import React, { useState, useEffect, useCallback } from "react";
import { View, Text, Modal, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";

export default function CommentsModal({ visible, postId, onClose, onCommentAdded }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    try {
      const res = await client.get(`/posts/${postId}/comments`);
      setComments(res.data);
    } catch (err) { console.log("Failed to load comments:", err.message); } finally { setLoading(false); }
  }, [postId]);

  useEffect(() => { if (visible) load(); }, [visible, load]);

  const submit = async () => {
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      await client.post(`/posts/${postId}/comment`, { comment: text.trim() });
      setText("");
      await load();
      onCommentAdded?.();
    } catch (err) { console.log("Failed to comment:", err.message); } finally { setSubmitting(false); }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Comments</Text>
            <TouchableOpacity onPress={onClose}><Ionicons name="close" size={22} color={colors.text} /></TouchableOpacity>
          </View>

          {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} /> : (
            <FlatList
              data={comments}
              keyExtractor={(item) => String(item.id)}
              style={{ maxHeight: 320 }}
              ListEmptyComponent={<Text style={styles.emptyText}>No comments yet. Be the first to comment.</Text>}
              renderItem={({ item }) => (
                <View style={styles.commentRow}>
                  {item.profile_image ? <Image source={{ uri: `${API_HOST}${item.profile_image}` }} style={styles.avatar} /> :
                    <View style={styles.avatar}><Ionicons name="person" size={16} color={colors.textSecondary} /></View>}
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={styles.commentName}>{item.full_name}</Text>
                    <Text style={styles.commentText}>{item.comment}</Text>
                  </View>
                </View>
              )}
            />
          )}

          <View style={styles.inputRow}>
            <TextInput style={styles.input} placeholder="Add a comment..." placeholderTextColor={colors.textSecondary} value={text} onChangeText={setText} />
            <TouchableOpacity onPress={submit} disabled={!text.trim() || submitting}>
              <Ionicons name="send" size={20} color={text.trim() ? colors.primary : colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors) => StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, maxHeight: "80%" },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: "center", marginBottom: 10 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700" },
  emptyText: { color: colors.textSecondary, fontSize: 13, textAlign: "center", marginTop: 20 },
  commentRow: { flexDirection: "row", paddingVertical: 8 },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  commentName: { color: colors.text, fontWeight: "700", fontSize: 12 },
  commentText: { color: colors.text, fontSize: 13, marginTop: 2 },
  inputRow: { flexDirection: "row", alignItems: "center", marginTop: 12, gap: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  input: { flex: 1, backgroundColor: colors.surfaceLight, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, color: colors.text }
});
