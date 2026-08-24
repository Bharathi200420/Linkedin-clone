import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function AppLogo({ size = 64 }) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: size * 0.42 }]}>in</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { backgroundColor: "#0A66C2", alignItems: "center", justifyContent: "center" },
  text: { color: "#fff", fontWeight: "800" }
});
