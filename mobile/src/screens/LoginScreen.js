import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import colors from "../theme/colors";
import AppLogo from "../components/AppLogo";
import { useAuth } from "../context/AuthContext";
import client, { setAuthToken } from "../api/client";
import {
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_IOS_CLIENT_ID,
  GOOGLE_WEB_CLIENT_ID
} from "../config/googleAuth";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID,
    webClientId: GOOGLE_WEB_CLIENT_ID,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || undefined,
    iosClientId: GOOGLE_IOS_CLIENT_ID || undefined
  });

  React.useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;
      handleGoogleToken(id_token);
    }
  }, [response]);

  const handleGoogleToken = async (idToken) => {
    setGoogleLoading(true);
    try {
      const res = await client.post("/auth/google", { idToken });
      // Reuse AuthContext's storage pathway by calling login-equivalent manually:
      setAuthToken(res.data.token);
      // AuthContext doesn't expose a direct "setFromGoogle", so we piggyback via login flow:
      await import("@react-native-async-storage/async-storage").then(async ({ default: AsyncStorage }) => {
        await AsyncStorage.setItem("auth_token", res.data.token);
        await AsyncStorage.setItem("auth_user", JSON.stringify(res.data.user));
      });
      // Force app to pick up session: simplest is to prompt a manual reload via login() re-check.
      // Since AuthContext only reads storage on first mount, we trigger a state refresh here:
      global.__forceAuthReload && global.__forceAuthReload();
      Alert.alert("Signed in with Google", "Welcome! Please reopen the app if it doesn't refresh automatically.");
    } catch (err) {
      Alert.alert("Google sign-in failed", err.response?.data?.message || "Please try again.");
    } finally { setGoogleLoading(false); }
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) { setError("Please enter your email and password."); return; }
    setLoading(true); setError(null);
    try { await login(email.trim().toLowerCase(), password); }
    catch (err) { setError(err.response?.data?.message || "Couldn't sign in. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={{ alignItems: "center", marginBottom: 20 }}><AppLogo size={64} /></View>
          <Text style={styles.title}>Sign in</Text>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="you@example.com" placeholderTextColor={colors.textSecondary} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <TextInput style={styles.passwordInput} placeholder="Enter your password" placeholderTextColor={colors.textSecondary} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}><Text style={styles.showText}>{showPassword ? "Hide" : "Show"}</Text></TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate("ForgotPassword")}><Text style={styles.forgotText}>Forgot password?</Text></TouchableOpacity>

          <TouchableOpacity style={[styles.loginBtn, loading && styles.loginBtnDisabled]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>Sign in</Text>}
          </TouchableOpacity>

          <View style={styles.dividerRow}><View style={styles.dividerLine} /><Text style={styles.dividerText}>or</Text><View style={styles.dividerLine} /></View>

          <TouchableOpacity style={styles.googleBtn} disabled={!request || googleLoading} onPress={() => promptAsync()}>
            {googleLoading ? <ActivityIndicator color={colors.text} /> : <Text style={styles.googleBtnText}>Continue with Google</Text>}
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={styles.signupText}>New to LinkedIn? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Signup")}><Text style={styles.signupLink}>Join now</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 24, flexGrow: 1, justifyContent: "center" },
  title: { color: colors.text, fontSize: 22, fontWeight: "700", marginBottom: 20, textAlign: "center" },
  errorText: { color: colors.danger, fontSize: 13, marginBottom: 14 },
  label: { color: colors.textSecondary, fontSize: 12, marginBottom: 6, marginTop: 14 },
  input: { backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 14, borderWidth: 1, borderColor: colors.border },
  passwordRow: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 8, borderWidth: 1, borderColor: colors.border, paddingRight: 14 },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: 14 },
  showText: { color: colors.primaryLight, fontSize: 12, fontWeight: "700" },
  forgotText: { color: colors.primaryLight, fontSize: 13, fontWeight: "600", marginTop: 10, alignSelf: "flex-end" },
  loginBtn: { backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 14, alignItems: "center", marginTop: 20 },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  dividerRow: { flexDirection: "row", alignItems: "center", marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textSecondary, marginHorizontal: 10, fontSize: 12 },
  googleBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 24, paddingVertical: 14, alignItems: "center" },
  googleBtnText: { color: colors.text, fontSize: 14, fontWeight: "700" },
  signupRow: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  signupText: { color: colors.textSecondary, fontSize: 13 },
  signupLink: { color: colors.primaryLight, fontSize: 13, fontWeight: "700" }
});
