const express = require("express");
const authRoutes = require("./routes/auth");
const notesRoutes = require("./routes/notes");
const adminRoutes = require("./routes/admin");
const { authenticate } = require("./middleware/auth");

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

app.get("/", (req, res) => {
  res.json({
    name: "Secure Connect and Communication Platform",
    status: "running",
    version: "1.0.0",
    endpoints: {
      signup: "POST /api/auth/signup",
      login: "POST /api/auth/login",
      profile: "GET /api/auth/me",
      notes: "/api/notes",
      adminUsers: "GET /api/admin/users"
    },
    realtime: "Socket.IO (JWT required)"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", authenticate, notesRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((error, req, res, next) => {
  console.error("[error]", error);
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  res.status(status).json({
    message: status === 500 ? "An unexpected server error occurred." : error.message
  });
});

module.exports = app;
