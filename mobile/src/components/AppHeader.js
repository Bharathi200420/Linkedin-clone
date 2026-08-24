import React from "react";
import { View, TextInput, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";

export default function AppHeader({
  avatarUri, placeholder = "Search", showSettings = true,
  onAvatarPress, onSearchPress, onSettingsPress, onMessagesPress
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onAvatarPress} style={styles.avatar}>
        {avatarUri ? <Image source={{ uri: avatarUri }} style={styles.avatarImg} /> : <Ionicons name="person" size={20} color={colors.textSecondary} />}
      </TouchableOpacity>

      <TouchableOpacity style={styles.searchBar} onPress={onSearchPress} activeOpacity={0.7}>
        <Ionicons name="search" size={16} color={colors.textSecondary} />
        <TextInput placeholder={placeholder} placeholderTextColor={colors.textSecondary} style={styles.searchInput} editable={false} pointerEvents="none" />
      </TouchableOpacity>

      {showSettings && (
        <TouchableOpacity onPress={onSettingsPress} style={styles.iconBtn}>
          <Ionicons name="settings-outline" size={22} color={colors.text} />
        </TouchableOpacity>
      )}
      <TouchableOpacity onPress={onMessagesPress} style={styles.iconBtn}>
        <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, backgroundColor: colors.background },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  avatarImg: { width: 34, height: 34, borderRadius: 17 },
  searchBar: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: colors.surface, borderRadius: 6, marginHorizontal: 8, paddingHorizontal: 10, height: 34 },
  searchInput: { flex: 1, color: colors.text, marginLeft: 6, fontSize: 14 },
  iconBtn: { paddingHorizontal: 6 }
});
