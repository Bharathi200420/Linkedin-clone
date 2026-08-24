import React, { useState } from "react";
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../theme/colors";

// Simple text-based date/time entry so no extra native picker package is required.
// Swap for @react-native-community/datetimepicker later if you want a native wheel picker.
export default function SchedulePickerModal({ visible, onClose, onConfirm }) {
  const [value, setValue] = useState("");

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Schedule for later</Text>
          <Text style={styles.subtitle}>Enter date & time (e.g. 2026-08-25 18:30)</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD HH:MM"
            placeholderTextColor={colors.textSecondary}
            value={value}
            onChangeText={setValue}
          />
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmBtn}
              onPress={() => { onConfirm(value); onClose(); }}
            >
              <Text style={styles.confirmText}>Set</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" },
  card: { width: "85%", backgroundColor: colors.surface, borderRadius: 12, padding: 18 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700" },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 4, marginBottom: 12 },
  input: {
    backgroundColor: colors.surfaceLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10,
    color: colors.text, fontSize: 14
  },
  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 16, gap: 16 },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 10 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  confirmBtn: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: colors.primary, borderRadius: 16 },
  confirmText: { color: "#fff", fontWeight: "700" }
});

