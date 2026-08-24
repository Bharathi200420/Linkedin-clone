import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import client from "../api/client";
import { useAuth } from "./AuthContext";
import { socket, joinUserRoom } from "../api/socket";

const NotifCtx = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const res = await client.get("/notifications/me");
      setUnreadCount(res.data.filter((n) => !n.is_read).length);
    } catch (err) {}
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!user) return;
    joinUserRoom(user.id);
    const handler = (payload) => { if (payload.userId === user.id) refresh(); };
    socket.on("notification:new", handler);
    return () => socket.off("notification:new", handler);
  }, [user, refresh]);

  return <NotifCtx.Provider value={{ unreadCount, refresh }}>{children}</NotifCtx.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotifCtx);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
