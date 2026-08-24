import React, { useState } from "react";
import { View, Text, Modal, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import colors from "../theme/colors";

// fields: [{ key: "title", label: "Title", placeholder: "e.g. Frontend Developer" }, ...]
export default function AddEntryModal({ visible, title, fields, onClose, onSave }) {
  const [values, setValues] = useState({});

  const handleSave = () => {
    onSave(values);
    setValues({});
  };

  const isValid = fields.every((f) => !f.required || (values[f.key] && values[f.key].trim()));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>

          {fields.map((f) => (
            <View key={f.key} style={{ marginTop: 12 }}>
              <Text style={styles.label}>{f.label}</Text>
              <TextInput
                style={styles.input}
                placeholder={f.placeholder}
                placeholderTextColor={colors.textSecondary}
                value={values[f.key] || ""}
                onChangeText={(t) => setValues((prev) => ({ ...prev, [f.key]: t }))}
              />
            </View>
          ))}

          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => { setValues({}); onClose(); }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={!isValid}
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, paddingBottom: 30 },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: "center", marginBottom: 14 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700" },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6 },
  input: { backgroundColor: colors.surfaceLight, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, color: colors.text, fontSize: 14 },
  row: { flexDirection: "row", justifyContent: "flex-end", marginTop: 20, gap: 16 },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 10 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  saveBtn: { paddingVertical: 8, paddingHorizontal: 18, backgroundColor: colors.primary, borderRadius: 16 },
  saveBtnDisabled: { backgroundColor: colors.surfaceLight },
  saveText: { color: "#fff", fontWeight: "700" }
});
