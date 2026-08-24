import { View, ActivityIndicator } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AppNavigator from "./AppNavigator";
import AuthNavigator from "./AuthNavigator";
import DashboardScreen from "../screens/DashboardScreen";
import ProfileScreen from "../screens/ProfileScreen";
import PublicProfileScreen from "../screens/PublicProfileScreen";
import MessagesScreen from "../screens/MessagesScreen";
import ConversationScreen from "../screens/ConversationScreen";
import PuzzleGamesScreen from "../screens/PuzzleGamesScreen";
import SudokuGameScreen from "../screens/SudokuGameScreen";
import ZipGameScreen from "../screens/ZipGameScreen";
import WendGameScreen from "../screens/WendGameScreen";
import PatchesGameScreen from "../screens/PatchesGameScreen";
import SavedPostsScreen from "../screens/SavedPostsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import SearchScreen from "../screens/SearchScreen";
import GroupsScreen from "../screens/GroupsScreen";
import PostDetailScreen from "../screens/PostDetailScreen";
import PostJobScreen from "../screens/PostJobScreen";
import LeaderboardScreen from "../screens/LeaderboardScreen";
import JobTrackerScreen from "../screens/JobTrackerScreen";
import JobPreferencesScreen from "../screens/JobPreferencesScreen";
import JobSearchScreen from "../screens/JobSearchScreen";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import LoadingScreen from "../components/LoadingScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();

  if (loading) return <LoadingScreen />;
  if (!user) return <AuthNavigator />;

  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, headerShadowVisible: false }}>
      <Stack.Screen name="MainTabs" component={AppNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PublicProfile" component={PublicProfileScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Messages" component={MessagesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Conversation" component={ConversationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PuzzleGames" component={PuzzleGamesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="SudokuGame" component={SudokuGameScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ZipGame" component={ZipGameScreen} options={{ headerShown: false }} />
      <Stack.Screen name="WendGame" component={WendGameScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PatchesGame" component={PatchesGameScreen} options={{ headerShown: false }} />
      <Stack.Screen name="SavedPosts" component={SavedPostsScreen} options={{ title: "Saved posts" }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Settings & privacy" }} />
      <Stack.Screen name="Groups" component={GroupsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PostJob" component={PostJobScreen} options={{ headerShown: false, presentation: "modal" }} />
      <Stack.Screen name="JobTracker" component={JobTrackerScreen} options={{ headerShown: false }} />
      <Stack.Screen name="JobPreferences" component={JobPreferencesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Leaderboard" component={LeaderboardScreen} options={{ headerShown: false }} />
      <Stack.Screen name="JobSearch" component={JobSearchScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}



