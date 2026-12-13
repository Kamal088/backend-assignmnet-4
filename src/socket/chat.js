const { Server } = require("socket.io");
const { verifyToken } = require("../utils/token");
const { ObjectId } = require("mongodb");
const { getDatabase } = require("../config/database");
const events = require("../services/events");

const ALLOWED_ROOMS = new Set(["general", "study", "projects"]);

function attachChat(server) {
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_ORIGIN || false },
    maxHttpBufferSize: 1e5
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication token required."));
      const payload = verifyToken(token);
      const user = await getDatabase().collection("users").findOne(
        { _id: new ObjectId(payload.sub) },
        { projection: { passwordHash: 0 } }
      );
      if (!user) return next(new Error("User account not found."));
      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid or expired authentication token."));
    }
  });

  io.on("connection", (socket) => {
    socket.emit("chat:ready", { message: "Connected securely.", username: socket.user.username });

    socket.on("room:join", (roomName, callback = () => {}) => {
      const room = typeof roomName === "string" ? roomName.trim().toLowerCase() : "";
      if (!ALLOWED_ROOMS.has(room)) {
        return callback({ ok: false, message: "Room is not available." });
      }
      for (const joined of socket.rooms) {
        if (ALLOWED_ROOMS.has(joined)) socket.leave(joined);
      }
      socket.join(room);
      callback({ ok: true, room });
      socket.to(room).emit("chat:notice", { message: `${socket.user.username} joined ${room}.` });
    });

    socket.on("chat:message", async (payload, callback = () => {}) => {
      try {
        const room = typeof payload?.room === "string" ? payload.room.trim().toLowerCase() : "";
        const message = typeof payload?.message === "string" ? payload.message.trim() : "";
        if (!ALLOWED_ROOMS.has(room) || !socket.rooms.has(room)) {
          return callback({ ok: false, message: "Join an available room before sending messages." });
        }
        if (!message || message.length > 1000) {
          return callback({ ok: false, message: "Message must contain 1 to 1000 characters." });
        }

        const chatMessage = {
          room,
          message,
          senderId: socket.user._id,
          username: socket.user.username,
          createdAt: new Date()
        };
        await getDatabase().collection("messages").insertOne(chatMessage);
        io.to(room).emit("chat:message", chatMessage);
        events.emit("chat:message", { username: socket.user.username, room });
        callback({ ok: true });
      } catch (error) {
        callback({ ok: false, message: "Message could not be sent." });
      }
    });
  });

  return io;
}

module.exports = { attachChat };
