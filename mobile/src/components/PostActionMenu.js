import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

export default function PostActionMenu({ visible, onClose, onEdit, onDelete }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <TouchableOpacity style={styles.row} onPress={() => { onEdit?.(); onClose(); }}>
            <Ionicons name="create-outline" size={20} color={colors.text} />
            <Text style={styles.label}>Edit post</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.row} onPress={() => { onDelete?.(); onClose(); }}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={[styles.label, { color: colors.danger }]}>Delete post</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20 },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: "center", marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 13, gap: 14 },
  label: { color: colors.text, fontSize: 14, fontWeight: "500" },
  closeBtn: { marginTop: 8, paddingVertical: 12, alignItems: "center" },
  closeText: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" }
});

