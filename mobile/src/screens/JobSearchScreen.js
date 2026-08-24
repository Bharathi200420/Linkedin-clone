import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, FlatList, Text, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

const HISTORY_KEY = "job_search_history";

export default function JobSearchScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [query, setQuery] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const runSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await client.get("/jobs", { params: { q: query.trim() } });
      setJobs(res.data);
      const raw = await AsyncStorage.getItem(HISTORY_KEY);
      const history = raw ? JSON.parse(raw) : [];
      const next = [{ id: Date.now(), query: query.trim() }, ...history.filter((h) => h.query.toLowerCase() !== query.trim().toLowerCase())].slice(0, 20);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch (err) { console.log("Job search failed:", err.message); } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color={colors.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Describe the job you want"
            placeholderTextColor={colors.textSecondary}
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={runSearch}
            returnKeyType="search"
            autoFocus
          />
        </View>
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} /> : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Type a job title, company, or location and search.</Text>}
          renderItem={({ item }) => (
            <View style={styles.jobCard}>
              <Text style={styles.jobTitle}>{item.title}</Text>
              {!!item.company && <Text style={styles.jobSub}>{item.company}</Text>}
              {!!item.location && <Text style={styles.jobSub}>{item.location}</Text>}
              {!!item.description && <Text style={styles.jobDesc} numberOfLines={3}>{item.description}</Text>}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, gap: 10 },
  searchBar: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 6, paddingHorizontal: 10, height: 38 },
  input: { flex: 1, color: colors.text, marginLeft: 6, fontSize: 14 },
  emptyText: { color: colors.textSecondary, textAlign: "center", marginTop: 30 },
  jobCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 14, marginBottom: 10 },
  jobTitle: { color: colors.text, fontWeight: "700", fontSize: 15 },
  jobSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  jobDesc: { color: colors.text, fontSize: 12, marginTop: 8, lineHeight: 17 }
});
