import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/ThemeContext";

export default function JobPreferencesScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [role, setRole] = useState("");
  const [loc, setLoc] = useState("");

  useEffect(() => {
    AsyncStorage.getItem("job_prefs").then((raw) => {
      if (raw) { const p = JSON.parse(raw); setRole(p.role || ""); setLoc(p.loc || ""); }
    });
  }, []);

  const save = async () => {
    await AsyncStorage.setItem("job_prefs", JSON.stringify({ role, loc }));
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Job preferences</Text>
        <View style={{ width: 22 }} />
      </View>
      <View style={{ padding: 16 }}>
        <Text style={styles.label}>Desired role</Text>
        <TextInput style={styles.input} value={role} onChangeText={setRole} placeholder="e.g. Frontend Developer" placeholderTextColor={colors.textSecondary} />
        <Text style={styles.label}>Preferred location</Text>
        <TextInput style={styles.input} value={loc} onChangeText={setLoc} placeholder="e.g. Chennai, Remote" placeholderTextColor={colors.textSecondary} />
        <TouchableOpacity style={styles.saveBtn} onPress={save}><Text style={styles.saveText}>Save preferences</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  label: { color: colors.textSecondary, fontSize: 12, marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, color: colors.text },
  saveBtn: { backgroundColor: colors.primary, borderRadius: 20, paddingVertical: 12, alignItems: "center", marginTop: 20 },
  saveText: { color: "#fff", fontWeight: "700" }
});
