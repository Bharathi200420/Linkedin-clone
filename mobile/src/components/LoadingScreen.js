import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";

export default function LoadingScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.haloCircle}>
        <View style={styles.innerCircle}>
          <Text style={styles.logoText}>in</Text>
        </View>
      </View>
      <ActivityIndicator color="#0A66C2" style={{ marginTop: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F1EE", alignItems: "center", justifyContent: "center" },
  haloCircle: { width: 180, height: 180, borderRadius: 90, backgroundColor: "#DCE7F5", alignItems: "center", justifyContent: "center" },
  innerCircle: { width: 130, height: 130, borderRadius: 65, backgroundColor: "#0A66C2", alignItems: "center", justifyContent: "center" },
  logoText: { color: "#fff", fontSize: 54, fontWeight: "800" }
});
