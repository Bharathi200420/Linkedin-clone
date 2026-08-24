import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const { mode, toggleTheme, colors } = useTheme();
  const [autoplay, setAutoplay] = useState(true);
  const [sound, setSound] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem("pref_autoplay").then((v) => v !== null && setAutoplay(v === "true"));
    AsyncStorage.getItem("pref_sound").then((v) => v !== null && setSound(v === "true"));
  }, []);

  const toggleAutoplay = async (val) => { setAutoplay(val); await AsyncStorage.setItem("pref_autoplay", String(val)); };
  const toggleSound = async (val) => { setSound(val); await AsyncStorage.setItem("pref_sound", String(val)); };

  const confirmLogout = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" }, { text: "Sign out", style: "destructive", onPress: logout }
    ]);
  };

  const confirmDelete = () => {
    Alert.alert("Delete account", "This permanently deletes your account and all your data. This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        setDeleting(true);
        try { await client.delete("/users/me"); await logout(); }
        catch (err) { Alert.alert("Couldn't delete account", "Please try again."); }
        finally { setDeleting(false); }
      }}
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Profile information</Text>
        <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border }]} onPress={() => navigation.navigate("Profile")}>
          <Text style={[styles.rowText, { color: colors.text }]}>Name, location, and industry</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border }]} onPress={() => Alert.alert("Verifications", "Identity verification isn't available yet.")}>
          <Text style={[styles.rowText, { color: colors.text }]}>Verifications</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Display</Text>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <Text style={[styles.rowText, { color: colors.text }]}>Dark mode</Text>
          <Switch value={mode === "dark"} onValueChange={toggleTheme} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>General preferences</Text>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <Text style={[styles.rowText, { color: colors.text }]}>Autoplay videos</Text>
          <Switch value={autoplay} onValueChange={toggleAutoplay} />
        </View>
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <Text style={[styles.rowText, { color: colors.text }]}>Sound effects</Text>
          <Switch value={sound} onValueChange={toggleSound} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Account management</Text>
        <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border }]} onPress={() => Alert.alert("Hibernate account", "Account hibernation isn't available yet.")}>
          <Text style={[styles.rowText, { color: colors.text }]}>Hibernate account</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.row, { borderBottomColor: colors.border }]} onPress={confirmDelete} disabled={deleting}>
          <Text style={[styles.rowText, { color: colors.danger }]}>{deleting ? "Deleting..." : "Close and delete account"}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={confirmLogout}><Text style={styles.logoutText}>Sign out</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  section: { paddingHorizontal: 16, paddingTop: 16 },
  sectionTitle: { fontSize: 12, fontWeight: "700", marginBottom: 8, textTransform: "uppercase" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1 },
  rowText: { fontSize: 14 },
  logoutBtn: { margin: 20, borderWidth: 1, borderColor: "#CC1016", borderRadius: 8, paddingVertical: 12, alignItems: "center" },
  logoutText: { color: "#CC1016", fontWeight: "700", fontSize: 14 }
});
