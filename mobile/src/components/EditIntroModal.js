import React, { useState, useEffect } from "react";
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function EditIntroModal({ visible, user, onClose, onSave, saving }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("");
  const [about, setAbout] = useState("");

  useEffect(() => {
    if (visible && user) {
      setFullName(user.full_name || "");
      setHeadline(user.headline || "");
      setLocation(user.location || "");
      setAbout(user.about || "");
    }
  }, [visible, user]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView keyboardShouldPersistTaps="handled">
            <Text style={styles.title}>Edit intro</Text>

            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholderTextColor={colors.textSecondary} />

            <Text style={styles.label}>Headline</Text>
            <TextInput style={styles.input} value={headline} onChangeText={setHeadline} placeholder="e.g. Frontend Developer | CSE Student" placeholderTextColor={colors.textSecondary} />

            <Text style={styles.label}>Location</Text>
            <TextInput style={styles.input} value={location} onChangeText={setLocation} placeholder="e.g. Tirunelveli, Tamil Nadu, India" placeholderTextColor={colors.textSecondary} />

            <Text style={styles.label}>About</Text>
            <TextInput style={[styles.input, styles.multiline]} value={about} onChangeText={setAbout} placeholder="Write a short summary about yourself" placeholderTextColor={colors.textSecondary} multiline />

            <View style={styles.row}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={saving}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => onSave({ full_name: fullName, headline, location, about })}
                disabled={saving}
              >
                <Text style={styles.saveText}>{saving ? "Saving..." : "Save"}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors) => StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, maxHeight: "85%" },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: "center", marginBottom: 14 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700", marginBottom: 14 },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: colors.surfaceLight, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, color: colors.text, fontSize: 14 },
  multiline: { minHeight: 90, textAlignVertical: "top" },
  row: { flexDirection: "row", justifyContent: "flex-end", gap: 16, marginTop: 22, marginBottom: 10 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 10 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  saveBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 20 },
  saveText: { color: "#fff", fontWeight: "700" }
});
