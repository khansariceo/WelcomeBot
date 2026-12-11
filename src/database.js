const Database = require("better-sqlite3");
const fs = require("node:fs");
const path = require("node:path");

const dataDir = path.join(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "welcomebot.sqlite"));
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY,
    welcome_enabled INTEGER NOT NULL DEFAULT 0,
    welcome_channel_id TEXT,
    welcome_message TEXT NOT NULL DEFAULT 'Welcome {user} to **{server}**!',
    leave_enabled INTEGER NOT NULL DEFAULT 0,
    leave_channel_id TEXT,
    leave_message TEXT NOT NULL DEFAULT '{username} has left {server}.',
    auto_role_ids TEXT NOT NULL DEFAULT '[]'
  );
`);

const defaults = db.prepare("INSERT OR IGNORE INTO guild_settings (guild_id) VALUES (?)");
const get = db.prepare("SELECT * FROM guild_settings WHERE guild_id = ?");
const update = db.prepare("UPDATE guild_settings SET " );
const allowedColumns = new Set([
  "welcome_enabled", "welcome_channel_id", "welcome_message",
  "leave_enabled", "leave_channel_id", "leave_message", "auto_role_ids"
]);

function ensureGuild(guildId) {
  defaults.run(guildId);
  return getGuild(guildId);
}
function getGuild(guildId) {
  return get.get(guildId);
}
function setGuild(guildId, column, value) {
  if (!allowedColumns.has(column)) throw new Error("Unsupported settings field");
  ensureGuild(guildId);
  db.prepare(`UPDATE guild_settings SET ${column} = ? WHERE guild_id = ?`).run(value, guildId);
  return getGuild(guildId);
}
module.exports = { db, ensureGuild, getGuild, setGuild };
