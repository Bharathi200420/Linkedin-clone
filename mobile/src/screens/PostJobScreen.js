import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

export default function PostJobScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [posting, setPosting] = useState(false);

  const submit = async () => {
    if (!title.trim()) { Alert.alert("Title required", "Please enter a job title."); return; }
    setPosting(true);
    try {
      await client.post("/jobs", { title: title.trim(), company: company.trim(), location: location.trim(), description: description.trim() });
      Alert.alert("Posted", "Your job listing is live.");
      navigation.goBack();
    } catch (err) { Alert.alert("Couldn't post job", "Please try again."); } finally { setPosting(false); }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="close" size={24} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Post a job</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={{ padding: 16 }}>
        <TextInput style={styles.input} placeholder="Job title" placeholderTextColor={colors.textSecondary} value={title} onChangeText={setTitle} />
        <TextInput style={styles.input} placeholder="Company" placeholderTextColor={colors.textSecondary} value={company} onChangeText={setCompany} />
        <TextInput style={styles.input} placeholder="Location" placeholderTextColor={colors.textSecondary} value={location} onChangeText={setLocation} />
        <TextInput style={[styles.input, { minHeight: 100, textAlignVertical: "top" }]} placeholder="Description" placeholderTextColor={colors.textSecondary} value={description} onChangeText={setDescription} multiline />
        <TouchableOpacity style={styles.submitBtn} onPress={submit} disabled={posting}><Text style={styles.submitText}>{posting ? "Posting..." : "Post job"}</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  input: { backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, marginBottom: 12 },
  submitBtn: { backgroundColor: colors.primary, borderRadius: 20, paddingVertical: 12, alignItems: "center", marginTop: 8 },
  submitText: { color: "#fff", fontWeight: "700" }
});
