import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../theme/colors";

export default function DeleteConfirmModal({ visible, onClose, onConfirm, deleting }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Delete this post?</Text>
          <Text style={styles.subtitle}>This can't be undone. The post will be removed from your profile and feed.</Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={deleting}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={onConfirm} disabled={deleting}>
              <Text style={styles.deleteText}>{deleting ? "Deleting..." : "Delete"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 30 },
  card: { width: "100%", backgroundColor: colors.surface, borderRadius: 12, padding: 18 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700" },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 8, lineHeight: 17 },
  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 18, gap: 16 },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 10 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  deleteBtn: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: colors.danger, borderRadius: 16 },
  deleteText: { color: "#fff", fontWeight: "700" }
});

