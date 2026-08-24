import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";
import client from "../api/client";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim()) { Alert.alert("Enter your email", "Please enter the email on your account."); return; }
    setLoading(true);
    try {
      await client.post("/auth/forgot-password", { email: email.trim().toLowerCase() });
      Alert.alert("Check your email", "If that account exists, a reset code was sent. Check your backend terminal too if email isn't configured.");
      navigation.navigate("ResetPassword", { email: email.trim().toLowerCase() });
    } catch (err) { Alert.alert("Something went wrong", "Please try again."); } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
      </View>
      <View style={{ padding: 24 }}>
        <Text style={styles.title}>Forgot password</Text>
        <Text style={styles.subtitle}>Enter your account email and we'll send you a reset code.</Text>
        <TextInput style={styles.input} placeholder="you@example.com" placeholderTextColor={colors.textSecondary} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TouchableOpacity style={styles.btn} onPress={submit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Send reset code</Text>}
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
