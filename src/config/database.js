const { MongoClient } = require("mongodb");
const env = require("./env");

let client;
let database;

async function connectDatabase() {
  client = new MongoClient(env.mongoUri);
  await client.connect();
  database = client.db(env.dbName);

  await Promise.all([
    database.collection("users").createIndex({ email: 1 }, { unique: true }),
    database.collection("users").createIndex({ username: 1 }, { unique: true }),
    database.collection("notes").createIndex({ ownerId: 1, updatedAt: -1 }),
    database.collection("messages").createIndex({ room: 1, createdAt: -1 })
  ]);

  console.log(`Database connected: ${env.dbName}`);
  return database;
}

function getDatabase() {
  if (!database) throw new Error("Database has not been connected.");
  return database;
}

async function closeDatabase() {
  if (client) await client.close();
}

module.exports = { connectDatabase, getDatabase, closeDatabase };
