const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const socketModule = require("./config/socket");
const postsRoutes = require("./routes/posts");
const usersRoutes = require("./routes/users");
const authRoutes = require("./routes/auth");
const notificationsRoutes = require("./routes/notifications");
const connectionsRoutes = require("./routes/connections");
const searchRoutes = require("./routes/search");
const savedPostsRoutes = require("./routes/savedPosts");
const jobsRoutes = require("./routes/jobs");
const messagesRoutes = require("./routes/messages");
const groupsRoutes = require("./routes/groups");
const puzzlesRoutes = require("./routes/puzzles");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/posts", postsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationsRoutes);
app.use("/api/connections", connectionsRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/saved-posts", savedPostsRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/groups", groupsRoutes);
app.use("/api/puzzles", puzzlesRoutes);

app.get("/", (req, res) => res.json({ status: "LinkedIn Clone API running" }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
socketModule.init(io);

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join", (userId) => {
    if (userId) {
      socket.join(`user:${userId}`);
      console.log(`Socket ${socket.id} joined room user:${userId}`);
    }
  });

  socket.on("disconnect", () => console.log("Socket disconnected:", socket.id));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, "0.0.0.0", () => console.log(`Server running on http://0.0.0.0:${PORT}`));
