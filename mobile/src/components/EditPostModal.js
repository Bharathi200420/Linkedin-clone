import React, { useState, useEffect } from "react";
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../theme/colors";

export default function EditPostModal({ visible, initialContent, onClose, onSave, saving }) {
  const [text, setText] = useState(initialContent || "");

  // Reset text whenever a new post is opened for editing
  useEffect(() => {
    if (visible) setText(initialContent || "");
  }, [visible, initialContent]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Edit post</Text>
          <TextInput
            style={styles.input}
            multiline
            value={text}
            onChangeText={setText}
            placeholder="What do you want to talk about?"
            placeholderTextColor={colors.textSecondary}
            autoFocus
          />
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={saving}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, !text.trim() && styles.saveBtnDisabled]}
              onPress={() => onSave(text)}
              disabled={!text.trim() || saving}
            >
              <Text style={styles.saveText}>{saving ? "Saving..." : "Save"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 20 },
  card: { width: "100%", backgroundColor: colors.surface, borderRadius: 12, padding: 18 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: 12 },
  input: {
    backgroundColor: colors.surfaceLight, borderRadius: 8, padding: 12,
    color: colors.text, fontSize: 14, minHeight: 100, textAlignVertical: "top"
  },
  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 16, gap: 16 },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 10 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  saveBtn: { paddingVertical: 8, paddingHorizontal: 18, backgroundColor: colors.primary, borderRadius: 16 },
  saveBtnDisabled: { backgroundColor: colors.surfaceLight },
  saveText: { color: "#fff", fontWeight: "700" }
});

