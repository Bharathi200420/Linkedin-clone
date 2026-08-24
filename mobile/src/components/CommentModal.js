import React, { useState } from "react";
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../theme/colors";

export default function CommentModal({ visible, onClose, onSubmit, submitting }) {
  const [text, setText] = useState("");

  const handleSubmit = () => {
    onSubmit(text);
    setText("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Add a comment</Text>
          <TextInput
            style={styles.input}
            multiline
            value={text}
            onChangeText={setText}
            placeholder="Write a comment..."
            placeholderTextColor={colors.textSecondary}
            autoFocus
          />
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={submitting}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.postBtn, !text.trim() && styles.postBtnDisabled]}
              onPress={handleSubmit}
              disabled={!text.trim() || submitting}
            >
              <Text style={styles.postText}>{submitting ? "Posting..." : "Post"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 24 },
  card: { width: "100%", backgroundColor: colors.surface, borderRadius: 12, padding: 18 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: 12 },
  input: {
    backgroundColor: colors.surfaceLight, borderRadius: 8, padding: 12,
    color: colors.text, fontSize: 14, minHeight: 80, textAlignVertical: "top"
  },
  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 16, gap: 16 },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 10 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  postBtn: { paddingVertical: 8, paddingHorizontal: 18, backgroundColor: colors.primary, borderRadius: 16 },
  postBtnDisabled: { backgroundColor: colors.surfaceLight },
  postText: { color: "#fff", fontWeight: "700" }
});
