import React, { useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

export default function JobTrackerScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const res = await client.get("/jobs/mine"); setJobs(res.data); }
    catch (err) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.title}>Job tracker</Text>
        <View style={{ width: 22 }} />
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList data={jobs} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: 16 }} ListEmptyComponent={<Text style={styles.emptyText}>You haven't posted any jobs yet.</Text>} renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.jobTitle}>{item.title}</Text>
            {!!item.company && <Text style={styles.jobSub}>{item.company}</Text>}
            <Text style={styles.jobSub}>Posted {new Date(item.created_at).toLocaleDateString()}</Text>
          </View>
        )} />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16 },
  title: { color: colors.text, fontSize: 17, fontWeight: "700" },
  emptyText: { color: colors.textSecondary, textAlign: "center", marginTop: 30 },
  card: { backgroundColor: colors.surface, borderRadius: 10, padding: 14, marginBottom: 10 },
  jobTitle: { color: colors.text, fontWeight: "700", fontSize: 15 },
  jobSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4 }
});
