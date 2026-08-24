import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";

const ACTIONS = [
  { id: "send", label: "Send profile in a message", icon: "paper-plane-outline" },
  { id: "share", label: "Share via...", icon: "share-social-outline" },
  { id: "contact", label: "Contact info", icon: "call-outline" },
  { id: "activity", label: "Activity", icon: "time-outline" },
  { id: "saved", label: "Saved items", icon: "bookmark-outline" },
  { id: "about", label: "About this member", icon: "information-circle-outline" }
];

export default function ProfileActionSheet({ visible, onClose, onSelect }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          {ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.row}
              onPress={() => { onSelect?.(action.id); onClose(); }}
            >
              <Ionicons name={action.icon} size={20} color={colors.text} />
              <Text style={styles.label}>{action.label}</Text>
            </TouchableOpacity>
          ))}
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
