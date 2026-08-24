import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";
import client from "../api/client";

export default function ResetPasswordScreen({ route, navigation }) {
  const { email } = route.params;
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!code.trim() || newPassword.length < 6) {
      Alert.alert("Check your entries", "Enter the 6-digit code and a password of at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await client.post("/auth/reset-password", { email, code: code.trim(), new_password: newPassword });
      Alert.alert("Password reset", "You can now sign in with your new password.", [
        { text: "OK", onPress: () => navigation.navigate("Login") }
      ]);
    } catch (err) {
      Alert.alert("Couldn't reset password", err.response?.data?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>
      <View style={{ padding: 24 }}>
        <Text style={styles.title}>Reset password</Text>
        <Text style={styles.subtitle}>Enter the 6-digit code sent to {email} and choose a new password.</Text>
        <TextInput
          style={styles.input}
          placeholder="6-digit code"
          placeholderTextColor={colors.textSecondary}
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
        />
        <TextInput
          style={[styles.input, { marginTop: 12 }]}
          placeholder="New password"
          placeholderTextColor={colors.textSecondary}
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
        />
        <TouchableOpacity style={styles.btn} onPress={submit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Reset password</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 16, paddingTop: 10 },
  title: { color: colors.text, fontSize: 20, fontWeight: "700", marginTop: 20 },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 8, marginBottom: 20, lineHeight: 18 },
  input: { backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, borderWidth: 1, borderColor: colors.border },
  btn: { backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 14, alignItems: "center", marginTop: 20 },
  btnText: { color: "#fff", fontWeight: "700" }
});
