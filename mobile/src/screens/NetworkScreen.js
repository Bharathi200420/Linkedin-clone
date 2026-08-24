import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";
import PuzzleCard from "../components/PuzzleCard";
import PersonCard from "../components/PersonCard";
import InvitationCard from "../components/InvitationCard";
import CelebrationCard from "../components/CelebrationCard";
import { puzzles, celebrations } from "../data/mockNetwork";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function NetworkScreen({ navigation }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("grow");
  const [profileViewers, setProfileViewers] = useState(0);
  const [connectionCount, setConnectionCount] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!user) return;
    try {
      const [statsRes, countRes, suggRes, pendingRes] = await Promise.all([
        client.get(`/users/${user.id}/stats`),
        client.get(`/connections/count/${user.id}`),
        client.get(`/users/${user.id}/suggestions`),
        client.get("/connections/me/pending")
      ]);
      setProfileViewers(statsRes.data.profileViews);
      setConnectionCount(countRes.data.count);
      setSuggestions(suggRes.data);
      setInvitations(pendingRes.data);
    } catch (err) {
      console.log("Failed to load network data:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleAccept = async (invitation) => {
    try {
      await client.post(`/connections/${invitation.connection_id}/accept`);
      setInvitations((prev) => prev.filter((i) => i.connection_id !== invitation.connection_id));
      setConnectionCount((c) => c + 1);
    } catch (err) {
      console.log("Accept failed:", err.message);
    }
  };

  const handleReject = async (invitation) => {
    try {
      await client.post(`/connections/${invitation.connection_id}/reject`);
      setInvitations((prev) => prev.filter((i) => i.connection_id !== invitation.connection_id));
    } catch (err) {
      console.log("Reject failed:", err.message);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Network</Text>
        <TouchableOpacity><Ionicons name="person-add-outline" size={22} color={colors.text} /></TouchableOpacity>
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity style={styles.tabBtn} onPress={() => setActiveTab("grow")}>
          <Text style={[styles.tabText, activeTab === "grow" && styles.tabTextActive]}>Grow</Text>
          {activeTab === "grow" && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabBtn} onPress={() => setActiveTab("catchup")}>
          <Text style={[styles.tabText, activeTab === "catchup" && styles.tabTextActive]}>Catch up</Text>
          {activeTab === "catchup" && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {activeTab === "grow" ? (
            <>
              {invitations.length > 0 && (
                <>
                  <TouchableOpacity style={styles.invitationsRow}>
                    <Text style={styles.invitationsText}>Invitations ({invitations.length})</Text>
                    <Ionicons name="arrow-forward" size={18} color={colors.text} />
                  </TouchableOpacity>
                  {invitations.map((inv) => (
                    <InvitationCard key={inv.connection_id} invitation={inv} onAccept={handleAccept} onReject={handleReject} />
                  ))}
                </>
              )}

              <Text style={styles.sectionTitle}>Need a reset? Try a puzzle ??</Text>
              {puzzles.map((p) => <PuzzleCard key={p.id} puzzle={p} />)}

              <TouchableOpacity style={styles.manageRow}>
                <View>
                  <Text style={styles.manageText}>Manage my network</Text>
                  <Text style={styles.manageSubText}>{connectionCount} connections</Text>
                </View>
                <Ionicons name="settings-outline" size={18} color={colors.text} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.premiumCard} onPress={() => navigation.navigate("Profile")}>
                <View style={styles.premiumHeaderRow}>
                  <Text style={styles.premiumBadge}>Live</Text>
                  <Text style={styles.sectionTitleInline}>People who viewed your profile</Text>
                </View>
                <Text style={styles.premiumSub}>{profileViewers} people viewed your profile</Text>
              </TouchableOpacity>

              <Text style={styles.sectionTitle}>People you may know</Text>
              {suggestions.length === 0 ? (
                <Text style={styles.emptyText}>No suggestions right now.</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {suggestions.map((p) => <PersonCard key={p.id} person={p} onPress={(id) => navigation.navigate("PublicProfile", { userId: id })} />)}
                </ScrollView>
              )}
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Recent celebrations</Text>
              {celebrations.map((c) => <CelebrationCard key={c.id} item={c} />)}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  headerTitle: { color: colors.text, fontSize: 20, fontWeight: "700" },
  tabRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: colors.border, paddingHorizontal: 16 },
  tabBtn: { marginRight: 24, paddingBottom: 10 },
  tabText: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" },
  tabTextActive: { color: colors.text },
  tabUnderline: { height: 2, backgroundColor: colors.primary, marginTop: 8, borderRadius: 1 },
  content: { padding: 16, paddingBottom: 30 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: 10, marginTop: 6 },
  sectionTitleInline: { color: colors.text, fontSize: 14, fontWeight: "700", flexShrink: 1 },
  emptyText: { color: colors.textSecondary, fontSize: 13 },
  manageRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, marginBottom: 16 },
  manageSubText: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  invitationsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: 16 },
  invitationsText: { color: colors.text, fontSize: 15, fontWeight: "700" },
  manageText: { color: colors.text, fontSize: 14, fontWeight: "600" },
  premiumCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginBottom: 20 },
  premiumHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  premiumBadge: { backgroundColor: "#57C7A6", color: "#000", fontSize: 10, fontWeight: "700", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 3, marginRight: 6 },
  premiumSub: { color: colors.textSecondary, fontSize: 12, marginTop: 6 }
});


