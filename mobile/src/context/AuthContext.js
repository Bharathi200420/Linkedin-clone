import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import client, { setAuthToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = async () => {
    try {
      const savedToken = await AsyncStorage.getItem("auth_token");
      const savedUser = await AsyncStorage.getItem("auth_user");
      if (savedToken && savedUser) {
        setAuthToken(savedToken);
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        try {
          const res = await client.get("/auth/me");
          setUser(res.data.user);
          await AsyncStorage.setItem("auth_user", JSON.stringify(res.data.user));
        } catch (err) { await logout(); }
      }
    } catch (err) {
      console.log("Failed to restore session:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();
    global.__forceAuthReload = restoreSession; // used after Google sign-in writes storage directly
    return () => { global.__forceAuthReload = null; };
  }, []);

  const login = async (email, password) => {
    const res = await client.post("/auth/login", { email, password });
    const { token: newToken, user: newUser } = res.data;
    setAuthToken(newToken); setToken(newToken); setUser(newUser);
    await AsyncStorage.setItem("auth_token", newToken);
    await AsyncStorage.setItem("auth_user", JSON.stringify(newUser));
    return newUser;
  };

  const register = async (full_name, email, password) => {
    const res = await client.post("/auth/register", { full_name, email, password });
    const { token: newToken, user: newUser } = res.data;
    setAuthToken(newToken); setToken(newToken); setUser(newUser);
    await AsyncStorage.setItem("auth_token", newToken);
    await AsyncStorage.setItem("auth_user", JSON.stringify(newUser));
    return newUser;
  };

  const logout = async () => {
    setAuthToken(null); setToken(null); setUser(null);
    await AsyncStorage.removeItem("auth_token");
    await AsyncStorage.removeItem("auth_user");
  };

  const updateUser = (partial) => {
    setUser((prev) => {
      const merged = { ...prev, ...partial };
      AsyncStorage.setItem("auth_user", JSON.stringify(merged)).catch(() => {});
      return merged;
    });
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

