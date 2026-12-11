require("dotenv").config();
const { REST, Routes } = require("discord.js");
const { commands } = require("./commands");

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error("DISCORD_TOKEN and CLIENT_ID are required.");
  process.exit(1);
}
const rest = new REST({ version: "10" }).setToken(DISCORD_TOKEN);
(async () => {
  const route = GUILD_ID
    ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
    : Routes.applicationCommands(CLIENT_ID);
  await rest.put(route, { body: commands });
  console.log(`Registered ${commands.length} slash commands ${GUILD_ID ? "for test guild " + GUILD_ID : "globally"}.`);
})().catch(error => {
  console.error("Command registration failed:", error);
  process.exit(1);
});
