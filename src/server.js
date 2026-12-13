const http = require("node:http");
const app = require("./app");
const env = require("./config/env");
const { connectDatabase, closeDatabase } = require("./config/database");
const { attachChat } = require("./socket/chat");

async function start() {
  await connectDatabase();
  const server = http.createServer(app);
  const io = attachChat(server);

  server.listen(env.port, () => {
    console.log(`Secure Connect API listening at http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Closing server...`);
    io.close();
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  console.error("Unable to start application:", error.message);
  process.exit(1);
});
