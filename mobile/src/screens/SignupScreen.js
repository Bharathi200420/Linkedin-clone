import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import colors from "../theme/colors";
import { useAuth } from "../context/AuthContext";

export default function SignupScreen({ navigation }) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSignup = async () => {
    if (!fullName.trim() || !email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await register(fullName.trim(), email.trim().toLowerCase(), password);
    } catch (err) {
      const message = err.response?.data?.message || "Couldn't create your account. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>LinkedIn</Text>
          <Text style={styles.title}>Join LinkedIn</Text>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Bharathi S"
            placeholderTextColor={colors.textSecondary}
            value={fullName}
            onChangeText={setFullName}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password (min. 6 characters)</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Create a password"
              placeholderTextColor={colors.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showText}>{showPassword ? "Hide" : "Show"}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.signupBtn, loading && styles.signupBtnDisabled]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signupBtnText}>Agree & Join</Text>}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already on LinkedIn? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.loginLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 24, flexGrow: 1, justifyContent: "center" },
  logo: { color: colors.primary, fontSize: 28, fontWeight: "800", marginBottom: 30 },
  title: { color: colors.text, fontSize: 22, fontWeight: "700", marginBottom: 20 },
  errorText: { color: colors.danger, fontSize: 13, marginBottom: 14 },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12,
    color: colors.text, fontSize: 14, borderWidth: 1, borderColor: colors.border
  },
  passwordRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 8,
    borderWidth: 1, borderColor: colors.border, paddingRight: 14
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 14 },
  showText: { color: colors.primaryLight, fontSize: 12, fontWeight: "700" },
  signupBtn: {
    backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 14,
    alignItems: "center", marginTop: 28
  },
  signupBtnDisabled: { opacity: 0.6 },
  signupBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  loginRow: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  loginText: { color: colors.textSecondary, fontSize: 13 },
  loginLink: { color: colors.primaryLight, fontSize: 13, fontWeight: "700" }
});
