import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";

export default function MessagesScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const res = await client.get("/messages/conversations"); setConversations(res.data); }
    catch (err) { console.log("Failed to load conversations:", err.message); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <SafeAreaView style={styles.container}><ActivityIndicator color={colors.primary} style={{ marginTop: 60 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Messaging</Text>
        <View style={{ width: 22 }} />
      </View>
      {conversations.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="chatbubbles-outline" size={40} color={colors.textSecondary} />
          <Text style={styles.emptyText}>No conversations yet</Text>
          <Text style={styles.emptySubtext}>Connect with people to start messaging them.</Text>
        </View>
      ) : (
        <FlatList data={conversations} keyExtractor={(item) => String(item.userId)} renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate("Conversation", { userId: item.userId, name: item.full_name })}>
            {item.profile_image ? <Image source={{ uri: `${API_HOST}${item.profile_image}` }} style={styles.avatar} /> :
              <View style={styles.avatar}><Ionicons name="person" size={22} color={colors.textSecondary} /></View>}
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.name}>{item.full_name}</Text>
              <Text style={styles.preview} numberOfLines={1}>{item.lastMessage || "Say hello ??"}</Text>
            </View>
          </TouchableOpacity>
        )} />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 18, fontWeight: "700" },
  emptyWrap: { alignItems: "center", marginTop: 60, paddingHorizontal: 30 },
  emptyText: { color: colors.text, fontSize: 15, fontWeight: "700", marginTop: 12 },
  emptySubtext: { color: colors.textSecondary, fontSize: 12, marginTop: 6, textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  name: { color: colors.text, fontSize: 14, fontWeight: "700" },
  preview: { color: colors.textSecondary, fontSize: 12, marginTop: 3 }
});
