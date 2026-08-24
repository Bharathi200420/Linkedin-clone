import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../context/ThemeContext";
import AppHeader from "../components/AppHeader";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";

const HISTORY_KEY = "job_search_history";
const SHOW_LIMIT = 3;

export default function JobsScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [jobs, setJobs] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    setHistory(raw ? JSON.parse(raw) : []);
  }, []);

  useEffect(() => { const unsub = navigation.addListener("focus", loadHistory); return unsub; }, [navigation, loadHistory]);

  const runSearch = async (query) => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await client.get("/jobs", { params: { q: query.trim() } });
      setJobs(res.data);
      const next = [{ id: Date.now(), query: query.trim() }, ...history.filter((h) => h.query.toLowerCase() !== query.trim().toLowerCase())].slice(0, 20);
      setHistory(next);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch (err) { console.log("Job search failed:", err.message); } finally { setLoading(false); }
  };

  const clearHistory = async () => { setHistory([]); await AsyncStorage.removeItem(HISTORY_KEY); };

  const visibleHistory = showAll ? history : history.slice(0, SHOW_LIMIT);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <AppHeader
        avatarUri={user?.profile_image ? `${API_HOST}${user.profile_image}` : null}
        placeholder="Describe the job you want"
        showSettings={false}
        onAvatarPress={() => navigation.navigate("Dashboard")}
        onSearchPress={() => navigation.navigate("JobSearch")}
        onMessagesPress={() => navigation.navigate("Messages")}
      />

      <View style={styles.chipRow}>
        <TouchableOpacity style={styles.chip} onPress={() => navigation.navigate("JobPreferences")}><Text style={styles.chipText}>Preferences</Text></TouchableOpacity>
        <TouchableOpacity style={styles.chip} onPress={() => navigation.navigate("JobTracker")}><Text style={styles.chipText}>Job tracker</Text></TouchableOpacity>
        <TouchableOpacity style={styles.chip} onPress={() => navigation.navigate("PostJob")}><Text style={styles.chipText}>Post a free job</Text></TouchableOpacity>
      </View>

      <FlatList
        data={jobs || []}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <>
            {history.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Recent job searches</Text>
                  <TouchableOpacity onPress={clearHistory}><Text style={styles.clearText}>Clear</Text></TouchableOpacity>
                </View>
                {visibleHistory.map((h) => (
                  <TouchableOpacity key={h.id} style={styles.searchRow} onPress={() => runSearch(h.query)}>
                    <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                    <Text style={styles.searchTitle}>{h.query}</Text>
                  </TouchableOpacity>
                ))}
                {history.length > SHOW_LIMIT && (
                  <TouchableOpacity onPress={() => setShowAll(!showAll)}>
                    <Text style={styles.showMoreText}>{showAll ? "Show less ^" : "Show more v"}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {loading && <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />}

            {!loading && jobs === null && (
              <View style={styles.centerCard}>
                <Ionicons name="briefcase-outline" size={40} color={colors.textSecondary} />
                <Text style={styles.centerTitle}>Search for jobs</Text>
                <Text style={styles.centerSub}>Start a search and we'll share opportunities that meet your search criteria.</Text>
                <TouchableOpacity style={styles.searchNowBtn} onPress={() => navigation.navigate("JobSearch")}>
                  <Text style={styles.searchNowText}>Search now</Text>
                </TouchableOpacity>
              </View>
            )}

            {!loading && jobs !== null && jobs.length === 0 && (
              <Text style={styles.emptyText}>No jobs found.</Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.jobCard}>
            <Text style={styles.jobTitle}>{item.title}</Text>
            {!!item.company && <Text style={styles.jobSub}>{item.company}</Text>}
            {!!item.location && <Text style={styles.jobSub}>{item.location}</Text>}
            {!!item.description && <Text style={styles.jobDesc} numberOfLines={3}>{item.description}</Text>}
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  chipRow: { flexDirection: "row", paddingHorizontal: 16, gap: 8, marginBottom: 14, flexWrap: "wrap" },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  chipText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  section: { paddingHorizontal: 16, marginBottom: 10 },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  clearText: { color: colors.primaryLight, fontSize: 13, fontWeight: "600" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  searchTitle: { color: colors.text, fontSize: 13, fontWeight: "600" },
  showMoreText: { color: colors.primaryLight, fontSize: 13, fontWeight: "600", textAlign: "center", marginTop: 10 },
  centerCard: { alignItems: "center", padding: 30 },
  centerTitle: { color: colors.text, fontSize: 17, fontWeight: "700", marginTop: 14 },
  centerSub: { color: colors.textSecondary, fontSize: 13, textAlign: "center", marginTop: 8, lineHeight: 18 },
  searchNowBtn: { borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 24, marginTop: 18 },
  searchNowText: { color: colors.primaryLight, fontWeight: "700", fontSize: 13 },
  emptyText: { color: colors.textSecondary, textAlign: "center", marginTop: 20 },
  jobCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 14, marginHorizontal: 16, marginBottom: 10 },
  jobTitle: { color: colors.text, fontWeight: "700", fontSize: 15 },
  jobSub: { color: colors.textSecondary, fontSize: 12, marginTop: 3 },
  jobDesc: { color: colors.text, fontSize: 12, marginTop: 8, lineHeight: 17 }
});
