import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import colors from "../theme/colors";
import ProfileActionSheet from "../components/ProfileActionSheet";
import PostActionMenu from "../components/PostActionMenu";
import EditPostModal from "../components/EditPostModal";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import AddEntryModal from "../components/AddEntryModal";
import EditIntroModal from "../components/EditIntroModal";
import client, { API_HOST } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { peopleAlsoViewed } from "../data/mockDashboard";

export default function ProfileScreen({ navigation }) {
  const { user, updateUser } = useAuth();
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const [connectionCount, setConnectionCount] = useState(0);
  const [myPosts, setMyPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [actionMenuVisible, setActionMenuVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [addModal, setAddModal] = useState(null);
  const [editIntroVisible, setEditIntroVisible] = useState(false);
  const [savingIntro, setSavingIntro] = useState(false);

  const profileImageUri = user?.profile_image ? `${API_HOST}${user.profile_image}` : null;
  const coverImageUri = user?.cover_image ? `${API_HOST}${user.cover_image}` : null;

  const fetchMyPosts = useCallback(async () => {
    try {
      setLoadingPosts(true);
      const res = await client.get(`/posts/user/${user.id}`);
      setMyPosts(res.data);
    } catch (err) {} finally { setLoadingPosts(false); }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchMyPosts();
    client.post(`/users/${user.id}/view`, { viewer_id: user.id }).catch(() => {});
    client.get(`/connections/count/${user.id}`).then((res) => setConnectionCount(res.data.count)).catch(() => {});
  }, [user, fetchMyPosts]);

  const pickImage = async (type) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert("Permission needed", "Allow photo access to change this picture."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.7 });
    if (result.canceled) return;
    const uri = result.assets[0].uri;
    try {
      const formData = new FormData();
      formData.append("image", { uri, name: `${type}.jpg`, type: "image/jpeg" });
      const res = await client.post(`/users/me/photo?type=${type}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
      const field = type === "cover" ? "cover_image" : "profile_image";
      updateUser({ [field]: res.data.url });
    } catch (err) {
      Alert.alert("Upload failed", "Couldn't save your photo. Please try again.");
    }
  };

  const removePhoto = async (type) => {
    try {
      await client.delete(`/users/me/photo?type=${type}`);
      const field = type === "cover" ? "cover_image" : "profile_image";
      updateUser({ [field]: null });
    } catch (err) { Alert.alert("Couldn't remove photo", "Please try again."); }
  };

  const confirmRemove = (type) => {
    Alert.alert("Remove photo", "Are you sure you want to remove this photo?", [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => removePhoto(type) }
    ]);
  };

  const openActionMenu = (post) => { setSelectedPost(post); setActionMenuVisible(true); };

  const handleEditSave = async (newContent) => {
    if (!selectedPost) return;
    try {
      setSaving(true);
      await client.put(`/posts/${selectedPost.id}`, { content: newContent });
      setMyPosts((prev) => prev.map((p) => (p.id === selectedPost.id ? { ...p, content: newContent } : p)));
      setEditModalVisible(false); setSelectedPost(null);
    } catch (err) { Alert.alert("Couldn't save changes", "Please try again."); } finally { setSaving(false); }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPost) return;
    try {
      setDeleting(true);
      await client.delete(`/posts/${selectedPost.id}`);
      setMyPosts((prev) => prev.filter((p) => p.id !== selectedPost.id));
      setDeleteModalVisible(false); setSelectedPost(null);
    } catch (err) { Alert.alert("Couldn't delete post", "Please try again."); } finally { setDeleting(false); }
  };

  const addEntry = (type, values) => {
    const entry = { id: Date.now(), ...values };
    if (type === "experience") setExperience((prev) => [entry, ...prev]);
    if (type === "education") setEducation((prev) => [entry, ...prev]);
    if (type === "certification") setCertifications((prev) => [entry, ...prev]);
    if (type === "skill") setSkills((prev) => [...prev, values.name]);
    if (type === "interest") setInterests((prev) => [...prev, values.name]);
    setAddModal(null);
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={styles.topBarTitle}>Profile</Text>
        <TouchableOpacity onPress={() => navigation.navigate("Settings")}><Ionicons name="settings-outline" size={22} color={colors.text} /></TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <TouchableOpacity activeOpacity={0.85} onPress={() => pickImage("cover")} onLongPress={() => coverImageUri && confirmRemove("cover")}>
          {coverImageUri ? <Image source={{ uri: coverImageUri }} style={styles.coverPhoto} /> : <View style={styles.coverPhoto}><Ionicons name="camera-outline" size={22} color={colors.textSecondary} /></View>}
        </TouchableOpacity>

        <View style={styles.profilePhotoWrap}>
          <TouchableOpacity onPress={() => pickImage("profile")} onLongPress={() => profileImageUri && confirmRemove("profile")}>
            {profileImageUri ? <Image source={{ uri: profileImageUri }} style={styles.profilePhoto} /> : <View style={styles.profilePhoto}><Ionicons name="person" size={40} color={colors.textSecondary} /></View>}
            <View style={styles.editBadge}><Ionicons name="camera" size={12} color="#fff" /></View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreBtn} onPress={() => setActionSheetVisible(true)}><Ionicons name="ellipsis-horizontal" size={20} color={colors.text} /></TouchableOpacity>
        </View>
        <Text style={styles.photoHint}>Tap a photo to change it · long-press to remove</Text>

        <View style={styles.infoBlock}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <Text style={styles.name}>{user.full_name}</Text>
            <TouchableOpacity onPress={() => setEditIntroVisible(true)}><Ionicons name="pencil-outline" size={18} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={styles.headline}>{user.headline || "Add a headline"}</Text>
          <Text style={styles.location}>{user.location || "Add your location"}</Text>
          <Text style={styles.connections}>{connectionCount} connections</Text>
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.openToBtn}><Text style={styles.openToText}>Open to</Text></TouchableOpacity>
            <TouchableOpacity style={styles.addSectionBtn} onPress={() => setEditIntroVisible(true)}><Text style={styles.addSectionText}>Add section</Text></TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>About</Text>
            <TouchableOpacity onPress={() => setEditIntroVisible(true)}><Ionicons name="pencil-outline" size={18} color={colors.text} /></TouchableOpacity>
          </View>
          <Text style={styles.aboutText}>{user.about || "Add a summary about yourself."}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Activity</Text>
          {loadingPosts ? <ActivityIndicator color={colors.primary} style={{ marginTop: 10 }} /> :
           myPosts.length === 0 ? <Text style={styles.emptyText}>You haven't posted anything yet.</Text> :
           myPosts.map((post) => (
            <View key={post.id} style={styles.activityCard}>
              <Text style={styles.activityContent} numberOfLines={4}>{post.content}</Text>
              <View style={styles.activityMetaRow}>
                <Text style={styles.activityMeta}>{new Date(post.created_at).toLocaleDateString()} · {post.like_count} likes · {post.comment_count} comments</Text>
                <TouchableOpacity onPress={() => openActionMenu(post)}><Ionicons name="ellipsis-horizontal" size={16} color={colors.textSecondary} /></TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}><Text style={styles.sectionTitle}>Experience</Text><TouchableOpacity onPress={() => setAddModal("experience")}><Ionicons name="add" size={20} color={colors.text} /></TouchableOpacity></View>
          {experience.length === 0 ? <Text style={styles.emptyText}>No experience added yet.</Text> : experience.map((exp) => (
            <View key={exp.id} style={styles.experienceRow}><Ionicons name="briefcase-outline" size={22} color={colors.textSecondary} /><View style={{ marginLeft: 12, flex: 1 }}><Text style={styles.expTitle}>{exp.title}</Text><Text style={styles.expSub}>{exp.org}</Text><Text style={styles.expSub}>{exp.duration}</Text></View></View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}><Text style={styles.sectionTitle}>Education</Text><TouchableOpacity onPress={() => setAddModal("education")}><Ionicons name="add" size={20} color={colors.text} /></TouchableOpacity></View>
          {education.length === 0 ? <Text style={styles.emptyText}>No education added yet.</Text> : education.map((ed) => (
            <View key={ed.id} style={styles.experienceRow}><Ionicons name="school-outline" size={22} color={colors.textSecondary} /><View style={{ marginLeft: 12, flex: 1 }}><Text style={styles.expTitle}>{ed.school}</Text><Text style={styles.expSub}>{ed.degree}</Text><Text style={styles.expSub}>{ed.duration}</Text></View></View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}><Text style={styles.sectionTitle}>Licenses & certifications</Text><TouchableOpacity onPress={() => setAddModal("certification")}><Ionicons name="add" size={20} color={colors.text} /></TouchableOpacity></View>
          {certifications.length === 0 ? <Text style={styles.emptyText}>No certifications added yet.</Text> : certifications.map((cert) => (
            <View key={cert.id} style={styles.certCard}><Text style={styles.certTitle}>{cert.title}</Text><Text style={styles.expSub}>{cert.issuer}</Text><Text style={styles.expSub}>Credential ID {cert.credentialId}</Text></View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}><Text style={styles.sectionTitle}>Skills ({skills.length})</Text><TouchableOpacity onPress={() => setAddModal("skill")}><Ionicons name="add" size={20} color={colors.text} /></TouchableOpacity></View>
          {skills.length === 0 ? <Text style={styles.emptyText}>No skills added yet.</Text> : <View style={styles.chipsWrap}>{skills.map((s) => <View key={s} style={styles.chip}><Text style={styles.chipText}>{s}</Text></View>)}</View>}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}><Text style={styles.sectionTitle}>Interests</Text><TouchableOpacity onPress={() => setAddModal("interest")}><Ionicons name="add" size={20} color={colors.text} /></TouchableOpacity></View>
          {interests.length === 0 ? <Text style={styles.emptyText}>No interests added yet.</Text> : <View style={styles.chipsWrap}>{interests.map((s) => <View key={s} style={styles.chip}><Text style={styles.chipText}>{s}</Text></View>)}</View>}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Who your viewers also viewed</Text>
          <Text style={styles.privateText}>Private to you</Text>
          {peopleAlsoViewed.map((p) => (
            <View key={p.id} style={styles.experienceRow}><View style={styles.smallAvatar}><Ionicons name="person" size={18} color={colors.textSecondary} /></View><View style={{ marginLeft: 12, flex: 1 }}><Text style={styles.expTitle}>{p.name}</Text><Text style={styles.expSub} numberOfLines={1}>{p.headline}</Text></View></View>
          ))}
        </View>
        <View style={{ height: 30 }} />
      </ScrollView>

      <ProfileActionSheet visible={actionSheetVisible} onClose={() => setActionSheetVisible(false)} onSelect={() => {}} />
      <PostActionMenu visible={actionMenuVisible} onClose={() => setActionMenuVisible(false)} onEdit={() => setEditModalVisible(true)} onDelete={() => setDeleteModalVisible(true)} />
      <EditPostModal visible={editModalVisible} initialContent={selectedPost?.content} saving={saving} onClose={() => { setEditModalVisible(false); setSelectedPost(null); }} onSave={handleEditSave} />
      <DeleteConfirmModal visible={deleteModalVisible} deleting={deleting} onClose={() => { setDeleteModalVisible(false); setSelectedPost(null); }} onConfirm={handleDeleteConfirm} />
      <AddEntryModal visible={addModal === "experience"} title="Add experience" fields={[{ key: "title", label: "Title", placeholder: "e.g. Frontend Developer Intern", required: true }, { key: "org", label: "Company", placeholder: "e.g. Booster Edu Tech", required: true }, { key: "duration", label: "Duration", placeholder: "e.g. Jun 2025 - Present" }]} onClose={() => setAddModal(null)} onSave={(v) => addEntry("experience", v)} />
      <AddEntryModal visible={addModal === "education"} title="Add education" fields={[{ key: "school", label: "School", placeholder: "e.g. Francis Xavier Engineering College", required: true }, { key: "degree", label: "Degree", placeholder: "e.g. B.E Computer Science" }, { key: "duration", label: "Duration", placeholder: "e.g. 2023 - Present" }]} onClose={() => setAddModal(null)} onSave={(v) => addEntry("education", v)} />
      <AddEntryModal visible={addModal === "certification"} title="Add certification" fields={[{ key: "title", label: "Title", placeholder: "e.g. C - Programming Course", required: true }, { key: "issuer", label: "Issuing organization", placeholder: "e.g. skillrack.com" }, { key: "credentialId", label: "Credential ID", placeholder: "optional" }]} onClose={() => setAddModal(null)} onSave={(v) => addEntry("certification", v)} />
      <AddEntryModal visible={addModal === "skill"} title="Add skill" fields={[{ key: "name", label: "Skill", placeholder: "e.g. React Native", required: true }]} onClose={() => setAddModal(null)} onSave={(v) => addEntry("skill", v)} />
      <AddEntryModal visible={addModal === "interest"} title="Add interest" fields={[{ key: "name", label: "Interest", placeholder: "e.g. Open Source", required: true }]} onClose={() => setAddModal(null)} onSave={(v) => addEntry("interest", v)} />
      <EditIntroModal
        visible={editIntroVisible}
        user={user}
        saving={savingIntro}
        onClose={() => setEditIntroVisible(false)}
        onSave={async (values) => {
          setSavingIntro(true);
          try {
            const res = await client.put("/users/me", values);
            updateUser(res.data.user);
            setEditIntroVisible(false);
          } catch (err) {
            Alert.alert("Couldn't save", "Please try again.");
          } finally {
            setSavingIntro(false);
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 },
  topBarTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  coverPhoto: { height: 90, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  profilePhotoWrap: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 16, marginTop: -36 },
  profilePhoto: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surface, borderWidth: 3, borderColor: colors.background, alignItems: "center", justifyContent: "center" },
  editBadge: { position: "absolute", bottom: 0, right: 0, backgroundColor: colors.primary, borderRadius: 10, padding: 4, borderWidth: 2, borderColor: colors.background },
  moreBtn: { padding: 6 },
  photoHint: { color: colors.textSecondary, fontSize: 10, paddingHorizontal: 16, marginTop: 4 },
  infoBlock: { paddingHorizontal: 16, marginTop: 10 },
  name: { color: colors.text, fontSize: 19, fontWeight: "700" },
  headline: { color: colors.text, fontSize: 13, marginTop: 4, lineHeight: 18 },
  location: { color: colors.textSecondary, fontSize: 12, marginTop: 6 },
  connections: { color: colors.primaryLight, fontSize: 12, fontWeight: "600", marginTop: 4 },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  openToBtn: { backgroundColor: colors.primary, borderRadius: 18, paddingVertical: 8, paddingHorizontal: 20 },
  openToText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  addSectionBtn: { borderWidth: 1, borderColor: colors.primaryLight, borderRadius: 18, paddingVertical: 8, paddingHorizontal: 16 },
  addSectionText: { color: colors.primaryLight, fontWeight: "700", fontSize: 13 },
  section: { paddingHorizontal: 16, paddingVertical: 16, borderTopWidth: 8, borderTopColor: colors.background },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
  aboutText: { color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 4 },
  emptyText: { color: colors.textSecondary, fontSize: 13, marginTop: 4 },
  activityCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginTop: 10 },
  activityContent: { color: colors.text, fontSize: 13, lineHeight: 18 },
  activityMetaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  activityMeta: { color: colors.textSecondary, fontSize: 11 },
  experienceRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 12 },
  expTitle: { color: colors.text, fontSize: 14, fontWeight: "600" },
  expSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  smallAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surfaceLight, alignItems: "center", justifyContent: "center" },
  certCard: { backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginTop: 10 },
  certTitle: { color: colors.text, fontSize: 13, fontWeight: "700" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  chip: { backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  chipText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  privateText: { color: colors.textSecondary, fontSize: 11, marginTop: 2 }
});