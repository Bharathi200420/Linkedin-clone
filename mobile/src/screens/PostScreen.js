import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import colors from "../theme/colors";
import AudiencePickerModal from "../components/AudiencePickerModal";
import PostMenuModal from "../components/PostMenuModal";
import SchedulePickerModal from "../components/SchedulePickerModal";
import { audienceOptions } from "../data/mockComposer";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function PostScreen({ navigation }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [audience, setAudience] = useState("anyone");
  const [audienceModalVisible, setAudienceModalVisible] = useState(false);
  const [menuModalVisible, setMenuModalVisible] = useState(false);
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [scheduledAt, setScheduledAt] = useState(null);
  const [localImageUri, setLocalImageUri] = useState(null);
  const [posting, setPosting] = useState(false);

  const audienceLabel = audienceOptions.find((a) => a.id === audience)?.label ?? "Anyone";

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Allow photo access to attach an image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (!result.canceled) setLocalImageUri(result.assets[0].uri);
  };

  const handleMenuSelect = (optionId) => {
    if (optionId === "media") pickImage();
    else console.log("Selected post option:", optionId);
  };

  const uploadImageIfNeeded = async () => {
    if (!localImageUri) return null;
    const formData = new FormData();
    formData.append("image", { uri: localImageUri, name: "post.jpg", type: "image/jpeg" });
    const res = await client.post("/posts/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
    return res.data.url; // relative path stored in DB
  };

  const handlePost = async () => {
    setPosting(true);
    try {
      const mediaUrl = await uploadImageIfNeeded();
      await client.post("/posts", {
        content: text,
        media_url: mediaUrl,
        visibility: audience,
        scheduled_at: scheduledAt
      });
      setText("");
      setLocalImageUri(null);
      setScheduledAt(null);
      navigation?.navigate("Home");
    } catch (err) {
      console.log("Failed to post:", err.message);
      Alert.alert("Couldn't post", err.response?.data?.message || "Please try again.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.postBtn, !text.trim() && styles.postBtnDisabled]} disabled={!text.trim() || posting} onPress={handlePost}>
          <Text style={[styles.postBtnText, !text.trim() && styles.postBtnTextDisabled]}>
            {posting ? "Posting..." : scheduledAt ? "Schedule" : "Post"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.authorRow}>
          <View style={styles.avatar}><Ionicons name="person" size={22} color={colors.textSecondary} /></View>
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.authorName}>{user?.full_name}</Text>
            <TouchableOpacity style={styles.audienceBtn} onPress={() => setAudienceModalVisible(true)}>
              <Ionicons name="earth" size={12} color={colors.textSecondary} />
              <Text style={styles.audienceText}>{audienceLabel}</Text>
              <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          style={styles.input}
          placeholder="What do you want to talk about?"
          placeholderTextColor={colors.textSecondary}
          multiline
          value={text}
          onChangeText={setText}
          autoFocus
        />

        {localImageUri && (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: localImageUri }} style={styles.image} resizeMode="cover" />
            <TouchableOpacity style={styles.removeImageBtn} onPress={() => setLocalImageUri(null)}>
              <Ionicons name="close" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {scheduledAt ? (
          <TouchableOpacity style={styles.scheduleChip} onPress={() => setScheduleModalVisible(true)}>
            <Ionicons name="time-outline" size={14} color={colors.primaryLight} />
            <Text style={styles.scheduleChipText}>Scheduled for {scheduledAt}</Text>
            <TouchableOpacity onPress={() => setScheduledAt(null)}><Ionicons name="close" size={14} color={colors.textSecondary} /></TouchableOpacity>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      <View style={styles.toolbar}>
        <View style={styles.toolbarLeft}>
          <TouchableOpacity style={styles.toolbarIcon} onPress={pickImage}>
            <Ionicons name="image-outline" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolbarIcon} onPress={() => setScheduleModalVisible(true)}>
            <Ionicons name="time-outline" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.plusBtn} onPress={() => setMenuModalVisible(true)}>
          <Ionicons name="add" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <AudiencePickerModal visible={audienceModalVisible} selected={audience} onSelect={setAudience} onClose={() => setAudienceModalVisible(false)} />
      <PostMenuModal visible={menuModalVisible} onClose={() => setMenuModalVisible(false)} onSelect={handleMenuSelect} />
      <SchedulePickerModal visible={scheduleModalVisible} onClose={() => setScheduleModalVisible(false)} onConfirm={setScheduledAt} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 },
  postBtn: { backgroundColor: colors.primary, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 18 },
  postBtnDisabled: { backgroundColor: colors.surfaceLight },
  postBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  postBtnTextDisabled: { color: colors.textSecondary },
  authorRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, marginTop: 8 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  authorName: { color: colors.text, fontWeight: "700", fontSize: 14 },
  audienceBtn: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surfaceLight, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, marginTop: 4, alignSelf: "flex-start", gap: 4 },
  audienceText: { color: colors.textSecondary, fontSize: 11, fontWeight: "600", marginHorizontal: 2 },
  input: { color: colors.text, fontSize: 16, paddingHorizontal: 16, paddingTop: 16, minHeight: 140, textAlignVertical: "top" },
  imageWrapper: { marginHorizontal: 16, marginTop: 10, borderRadius: 10, overflow: "hidden" },
  image: { width: "100%", height: 220 },
  removeImageBtn: { position: "absolute", top: 8, right: 8, backgroundColor: "rgba(0,0,0,0.6)", borderRadius: 12, padding: 4 },
  scheduleChip: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 6, backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12, marginHorizontal: 16, marginTop: 12 },
  scheduleChipText: { color: colors.primaryLight, fontSize: 12, fontWeight: "600" },
  toolbar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: 16, paddingVertical: 10 },
  toolbarLeft: { flexDirection: "row", gap: 20 },
  toolbarIcon: { padding: 2 },
  plusBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" }
});
