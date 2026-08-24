import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client, { API_HOST } from "../api/client";

export default function SearchScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("people");
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const runSearch = async (text) => {
    setQuery(text);
    if (!text.trim()) { setUsers([]); setPosts([]); setSearched(false); return; }
    setLoading(true);
    try {
      const res = await client.get("/search", { params: { q: text.trim() } });
      setUsers(res.data.users); setPosts(res.data.posts); setSearched(true);
    } catch (err) { console.log("Search failed:", err.message); } finally { setLoading(false); }
  };

  const results = tab === "people" ? users : posts;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={colors.textSecondary} />
          <TextInput style={styles.input} placeholder="Search people or posts" placeholderTextColor={colors.textSecondary} value={query} onChangeText={runSearch} autoFocus />
          {query.length > 0 && <TouchableOpacity onPress={() => runSearch("")}><Ionicons name="close-circle" size={18} color={colors.textSecondary} /></TouchableOpacity>}
        </View>
      </View>
      <View style={styles.tabRow}>
        <TouchableOpacity style={styles.tabBtn} onPress={() => setTab("people")}><Text style={[styles.tabText, tab === "people" && styles.tabTextActive]}>People</Text>{tab === "people" && <View style={styles.tabUnderline} />}</TouchableOpacity>
        <TouchableOpacity style={styles.tabBtn} onPress={() => setTab("posts")}><Text style={[styles.tabText, tab === "posts" && styles.tabTextActive]}>Posts</Text>{tab === "posts" && <View style={styles.tabUnderline} />}</TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> :
       !searched ? <View style={styles.centerWrap}><Ionicons name="search-outline" size={36} color={colors.textSecondary} /><Text style={styles.emptyText}>Search for people or posts on LinkedIn</Text></View> :
       results.length === 0 ? <View style={styles.centerWrap}><Text style={styles.emptyText}>No results for "{query}"</Text></View> :
       tab === "people" ? (
        <FlatList data={users} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: 16 }} renderItem={({ item }) => (
          <TouchableOpacity style={styles.personRow} onPress={() => navigation.navigate("PublicProfile", { userId: item.id })}>
            {item.profile_image ? <Image source={{ uri: `${API_HOST}${item.profile_image}` }} style={styles.avatar} /> : <View style={styles.avatar}><Ionicons name="person" size={22} color={colors.textSecondary} /></View>}
            <View style={{ marginLeft: 12, flex: 1 }}><Text style={styles.personName}>{item.full_name}</Text><Text style={styles.personHeadline} numberOfLines={1}>{item.headline || "LinkedIn member"}</Text></View>
          </TouchableOpacity>
        )} />
      ) : (
        <FlatList data={posts} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: 16 }} renderItem={({ item }) => (
          <TouchableOpacity style={styles.postRow} onPress={() => navigation.navigate("PublicProfile", { userId: item.user_id })}>
            <Text style={styles.personName}>{item.full_name}</Text>
            <Text style={styles.postContent} numberOfLines={3}>{item.content}</Text>
            <Text style={styles.postTime}>{new Date(item.created_at).toLocaleDateString()}</Text>
          </TouchableOpacity>
        )} />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 6, paddingBottom: 10, gap: 10 },
  searchBar: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 6, paddingHorizontal: 10, height: 38 },
  input: { flex: 1, color: colors.text, marginLeft: 6, fontSize: 14 },
  tabRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: 16 },
  tabBtn: { marginRight: 24, paddingBottom: 10 },
  tabText: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" },
  tabTextActive: { color: colors.text },
  tabUnderline: { height: 2, backgroundColor: colors.primary, marginTop: 8, borderRadius: 1 },
  centerWrap: { alignItems: "center", marginTop: 60, paddingHorizontal: 30 },
  emptyText: { color: colors.textSecondary, fontSize: 13, marginTop: 10, textAlign: "center" },
  personRow: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  personName: { color: colors.text, fontWeight: "700", fontSize: 14 },
  personHeadline: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  postRow: { backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 10 },
  postContent: { color: colors.text, fontSize: 13, marginTop: 6, lineHeight: 18 },
  postTime: { color: colors.textSecondary, fontSize: 11, marginTop: 6 }
});

