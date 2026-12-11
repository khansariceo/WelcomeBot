require("dotenv").config();
const { Client, GatewayIntentBits, Events } = require("discord.js");
const { ensureGuild } = require("./database");
const { onMemberJoin, onMemberLeave, handleInteraction } = require("./events");

if (!process.env.DISCORD_TOKEN) {
  console.error("Missing DISCORD_TOKEN. Copy .env.example to .env and configure your bot token.");
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

client.once(Events.ClientReady, ready => {
  console.log(`WelcomeBot online as ${ready.user.tag}`);
  for (const guild of client.guilds.cache.values()) ensureGuild(guild.id);
});
client.on(Events.GuildMemberAdd, member => onMemberJoin(member).catch(console.error));
client.on(Events.GuildMemberRemove, member => onMemberLeave(member).catch(console.error));
client.on(Events.InteractionCreate, interaction => handleInteraction(interaction).catch(async error => {
  console.error(error);
  if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
    await interaction.reply({ content: "Something went wrong while processing that command.", ephemeral: true }).catch(() => {});
  }
}));

client.login(process.env.DISCORD_TOKEN);
