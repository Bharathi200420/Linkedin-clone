import React from "react";
import { View, Text, Modal, TouchableOpacity, StyleSheet, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";
import { postMenuOptions } from "../data/mockComposer";

export default function PostMenuModal({ visible, onClose, onSelect }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>Add to your post</Text>

          <FlatList
            data={postMenuOptions}
            keyExtractor={(item) => item.id}
            numColumns={4}
            scrollEnabled={false}
            contentContainerStyle={{ marginTop: 16 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.gridItem}
                onPress={() => { onSelect(item.id); onClose(); }}
              >
                <View style={[styles.gridIcon, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon} size={22} color="#000" />
                </View>
                <Text style={styles.gridLabel} numberOfLines={2}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 20, paddingBottom: 30 },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: "center", marginBottom: 14 },
  title: { color: colors.text, fontSize: 16, fontWeight: "700" },
  gridItem: { width: "25%", alignItems: "center", marginBottom: 18 },
  gridIcon: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  gridLabel: { color: colors.text, fontSize: 11, textAlign: "center", marginTop: 6 },
  closeBtn: { marginTop: 6, paddingVertical: 10, alignItems: "center" },
  closeText: { color: colors.textSecondary, fontSize: 14, fontWeight: "600" }
});

