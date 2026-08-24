import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import client from "../api/client";
import { useAuth } from "../context/AuthContext";
import { socket, joinUserRoom } from "../api/socket";

export default function ConversationScreen({ route, navigation }) {
  const { userId, name } = route.params;
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const fetchMessages = useCallback(async () => {
    try { const res = await client.get(`/messages/${userId}`); setMessages(res.data); }
    catch (err) { console.log("Failed to load conversation:", err.message); } finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  useEffect(() => {
    if (!user) return;
    joinUserRoom(user.id);
    const handler = (payload) => {
      if (payload.toUserId === user.id && payload.fromUserId === Number(userId)) fetchMessages();
    };
    socket.on("message:new", handler);
    return () => socket.off("message:new", handler);
  }, [user, userId, fetchMessages]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    const content = text.trim();
    setText("");
    try { await client.post(`/messages/${userId}`, { content }); fetchMessages(); }
    catch (err) { console.log("Failed to send message:", err.message); } finally { setSending(false); }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.headerTitle}>{name}</Text>
        <View style={{ width: 22 }} />
      </View>
      {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.sender_id === user.id ? styles.myBubble : styles.theirBubble]}>
              <Text style={item.sender_id === user.id ? styles.myBubbleText : styles.theirBubbleText}>{item.content}</Text>
            </View>
          )}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />
      )}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.inputRow}>
          <TextInput style={styles.input} placeholder="Write a message..." placeholderTextColor={colors.textSecondary} value={text} onChangeText={setText} />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={!text.trim() || sending}>
            <Ionicons name="send" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  bubble: { maxWidth: "75%", borderRadius: 14, padding: 10, marginBottom: 8 },
  myBubble: { backgroundColor: colors.primary, alignSelf: "flex-end" },
  theirBubble: { backgroundColor: colors.surface, alignSelf: "flex-start" },
  myBubbleText: { color: "#fff", fontSize: 14 },
  theirBubbleText: { color: colors.text, fontSize: 14 },
  inputRow: { flexDirection: "row", alignItems: "center", padding: 10, borderTopWidth: 1, borderTopColor: colors.border, gap: 8, backgroundColor: colors.background },
  input: { flex: 1, backgroundColor: colors.surface, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, color: colors.text },
  sendBtn: { backgroundColor: colors.primary, borderRadius: 20, width: 40, height: 40, alignItems: "center", justifyContent: "center" }
});
