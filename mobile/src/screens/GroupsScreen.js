import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, TextInput, Modal, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

export default function GroupsScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createVisible, setCreateVisible] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try { const res = await client.get("/groups"); setGroups(res.data); }
    catch (err) { console.log(err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const joinOrLeave = async (group) => {
    try {
      if (group.joined) await client.post(`/groups/${group.id}/leave`);
      else await client.post(`/groups/${group.id}/join`);
      load();
    } catch (err) { Alert.alert("Failed", "Please try again."); }
  };

  const createGroup = async () => {
    if (!name.trim()) return;
    setCreating(true);
    try {
      await client.post("/groups", { name: name.trim(), description: description.trim() });
      setName(""); setDescription(""); setCreateVisible(false);
      load();
    } catch (err) { Alert.alert("Couldn't create group", "Please try again."); } finally { setCreating(false); }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Groups</Text>
        <TouchableOpacity onPress={() => setCreateVisible(true)}><Ionicons name="add" size={24} color={colors.text} /></TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList data={groups} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: 16 }} ListEmptyComponent={<Text style={styles.emptyText}>No groups yet. Create the first one.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            {!!item.description && <Text style={styles.desc}>{item.description}</Text>}
            <Text style={styles.members}>{item.member_count} members</Text>
            <TouchableOpacity style={[styles.joinBtn, item.joined && styles.joinedBtn]} onPress={() => joinOrLeave(item)}>
              <Text style={[styles.joinText, item.joined && styles.joinedText]}>{item.joined ? "Leave" : "Join"}</Text>
            </TouchableOpacity>
          </View>
        )} />
      )}
      <Modal visible={createVisible} transparent animationType="slide" onRequestClose={() => setCreateVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Create group</Text>
            <TextInput style={styles.input} placeholder="Group name" placeholderTextColor={colors.textSecondary} value={name} onChangeText={setName} />
            <TextInput style={[styles.input, { marginTop: 10, minHeight: 70 }]} placeholder="Description" placeholderTextColor={colors.textSecondary} value={description} onChangeText={setDescription} multiline />
            <View style={styles.row}>
              <TouchableOpacity onPress={() => setCreateVisible(false)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.createBtn} onPress={createGroup} disabled={creating}><Text style={styles.createText}>{creating ? "Creating..." : "Create"}</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  emptyText: { color: colors.textSecondary, textAlign: "center", marginTop: 30 },
  card: { backgroundColor: colors.surface, borderRadius: 10, padding: 14, marginBottom: 10 },
  name: { color: colors.text, fontWeight: "700", fontSize: 15 },
  desc: { color: colors.textSecondary, fontSize: 12, marginTop: 6 },
  members: { color: colors.textSecondary, fontSize: 11, marginTop: 8 },
  joinBtn: { alignSelf: "flex-start", borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 16, marginTop: 10 },
  joinedBtn: { backgroundColor: colors.surfaceLight, borderColor: colors.border },
  joinText: { color: colors.primaryLight, fontWeight: "700", fontSize: 12 },
  joinedText: { color: colors.textSecondary },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20 },
  sheetTitle: { color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: 14 },
  input: { backgroundColor: colors.surfaceLight, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, color: colors.text },
  row: { flexDirection: "row", justifyContent: "flex-end", gap: 16, marginTop: 18 },
  cancelText: { color: colors.textSecondary, fontWeight: "600" },
  createBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 18 },
  createText: { color: "#fff", fontWeight: "700" }
});
