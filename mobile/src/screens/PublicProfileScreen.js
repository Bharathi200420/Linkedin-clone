import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import colors from "../theme/colors";
import client, { API_HOST } from "../api/client";

export default function PublicProfileScreen({ route, navigation }) {
  const { userId } = route.params;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [connectionCount, setConnectionCount] = useState(0);
  const [status, setStatus] = useState("none");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [profileRes, postsRes, countRes, statusRes] =
        await Promise.all([
          client.get(`/users/${userId}`),
          client.get(`/posts/user/${userId}`),
          client.get(`/connections/count/${userId}`),
          client.get(`/connections/status/${userId}`),
        ]);

      setProfile(profileRes.data);
      setPosts(postsRes.data);
      setConnectionCount(countRes.data.count);
      setStatus(statusRes.data.status);

      // Register this profile visit
      client.post(`/users/${userId}/view`).catch(() => {});
    } catch (err) {
      console.log("Failed to load profile:", err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleConnect = async () => {
    try {
      await client.post("/connections/request", {
        target_user_id: userId,
      });

      setStatus("pending_sent");
    } catch (err) {
      Alert.alert(
        "Couldn't send request",
        err.response?.data?.message || "Please try again."
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator
          color={colors.primary}
          style={{ marginTop: 60 }}
        />
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.emptyText}>Profile not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons
            name="arrow-back"
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        <Text style={styles.topBarTitle}>Profile</Text>

        <View style={{ width: 22 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {profile.cover_image ? (
          <Image
            source={{ uri: `${API_HOST}${profile.cover_image}` }}
            style={styles.coverPhoto}
          />
        ) : (
          <View style={styles.coverPhoto} />
        )}

        <View style={styles.profilePhotoWrap}>
          {profile.profile_image ? (
            <Image
              source={{ uri: `${API_HOST}${profile.profile_image}` }}
              style={styles.profilePhoto}
            />
          ) : (
            <View style={styles.profilePhoto}>
              <Ionicons
                name="person"
                size={40}
                color={colors.textSecondary}
              />
            </View>
          )}
        </View>

        <View style={styles.infoBlock}>
          <Text style={styles.name}>{profile.full_name}</Text>

          {!!profile.headline && (
            <Text style={styles.headline}>
              {profile.headline}
            </Text>
          )}

          {!!profile.location && (
            <Text style={styles.location}>
              {profile.location}
            </Text>
          )}

          <Text style={styles.connections}>
            {connectionCount} connections
          </Text>

          <View style={styles.actionRow}>
            {status === "connected" ? (
              <TouchableOpacity
                style={styles.messageBtn}
                onPress={() =>
                  navigation.navigate("Conversation", {
                    userId: profile.id,
                    name: profile.full_name,
                  })
                }
              >
                <Text style={styles.messageBtnText}>
                  Message
                </Text>
              </TouchableOpacity>
            ) : status === "pending_sent" ? (
              <View style={styles.pendingBtn}>
                <Text style={styles.pendingText}>
                  Pending
                </Text>
              </View>
            ) : status === "pending_received" ? (
              <View style={styles.pendingBtn}>
                <Text style={styles.pendingText}>
                  Respond in Network
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.connectBtn}
                onPress={handleConnect}
              >
                <Text style={styles.connectBtnText}>
                  Connect
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {!!profile.about && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>

            <Text style={styles.aboutText}>
              {profile.about}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity</Text>

          {posts.length === 0 ? (
            <Text style={styles.emptyText}>
              No posts yet.
            </Text>
          ) : (
            posts.map((post) => (
              <View
                key={post.id}
                style={styles.activityCard}
              >
                <Text
                  style={styles.activityContent}
                  numberOfLines={4}
                >
                  {post.content}
                </Text>

                <Text style={styles.activityMeta}>
                  {new Date(post.created_at).toLocaleDateString()} ·{" "}
                  {post.like_count} likes ·{" "}
                  {post.comment_count} comments
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },

  topBarTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
  },

  coverPhoto: {
    height: 90,
    backgroundColor: colors.surfaceLight,
  },

  profilePhotoWrap: {
    paddingHorizontal: 16,
    marginTop: -36,
  },

  profilePhoto: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },

  infoBlock: {
    paddingHorizontal: 16,
    marginTop: 10,
  },

  name: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
  },

  headline: {
    color: colors.text,
    fontSize: 13,
    marginTop: 4,
  },

  location: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },

  connections: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },

  actionRow: {
    flexDirection: "row",
    marginTop: 14,
  },

  connectBtn: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    paddingVertical: 9,
    paddingHorizontal: 24,
  },

  connectBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },

  messageBtn: {
    borderWidth: 1,
    borderColor: colors.primaryLight,
    borderRadius: 18,
    paddingVertical: 9,
    paddingHorizontal: 24,
  },

  messageBtnText: {
    color: colors.primaryLight,
    fontWeight: "700",
    fontSize: 13,
  },

  pendingBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingVertical: 9,
    paddingHorizontal: 20,
  },

  pendingText: {
    color: colors.textSecondary,
    fontWeight: "700",
    fontSize: 13,
  },

  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 8,
    borderTopColor: colors.background,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },

  aboutText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },

  activityCard: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
  },

  activityContent: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
  },

  activityMeta: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 8,
  },

  emptyText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 10,
  },
});