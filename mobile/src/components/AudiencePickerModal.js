import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";
import { audienceOptions } from "../data/mockComposer";

export default function AudiencePickerModal({ visible, selected, onSelect, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Share with</Text>
          <Text style={styles.subtitle}>Choose who can see your post on LinkedIn</Text>

          {audienceOptions.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              style={styles.optionRow}
              onPress={() => { onSelect(opt.id); onClose(); }}
            >
              <View style={styles.optionIcon}>
                <Ionicons name={opt.icon} size={20} color={colors.text} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.optionLabel}>{opt.label}</Text>
                <Text style={styles.optionSub}>{opt.sublabel}</Text>
              </View>
              {selected === opt.id && (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20 },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: "center", marginBottom: 14 },
  title: { color: colors.text, fontSize: 18, fontWeight: "700" },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 4, marginBottom: 16 },
  optionRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  optionIcon: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceLight,
    alignItems: "center", justifyContent: "center"
  },
  optionLabel: { color: colors.text, fontSize: 14, fontWeight: "600" },
  optionSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  closeBtn: { marginTop: 10, paddingVertical: 12, alignItems: "center" },
  closeText: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" }
});

