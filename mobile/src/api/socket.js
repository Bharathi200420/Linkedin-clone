import { io } from "socket.io-client";

export const socket = io("http://localhost:5000", { autoConnect: true });

socket.on("connect", () => console.log("Socket connected:", socket.id));
socket.on("connect_error", (err) => console.log("Socket connect_error:", err.message));
socket.on("disconnect", (reason) => console.log("Socket disconnected:", reason));

export function joinUserRoom(userId) {
  if (!userId) return;
  if (socket.connected) socket.emit("join", userId);
  else socket.once("connect", () => socket.emit("join", userId));
}
