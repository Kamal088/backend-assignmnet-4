const EventEmitter = require("node:events");

const appEvents = new EventEmitter();
appEvents.setMaxListeners(25);

appEvents.on("user:registered", ({ username, email }) => {
  console.log(`[event] user:registered username=${username} email=${email}`);
});
appEvents.on("note:created", ({ ownerId, noteId }) => {
  console.log(`[event] note:created owner=${ownerId} note=${noteId}`);
});
appEvents.on("chat:message", ({ username, room }) => {
  console.log(`[event] chat:message user=${username} room=${room}`);
});

module.exports = appEvents;
