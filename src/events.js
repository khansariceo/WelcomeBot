const { EmbedBuilder } = require("discord.js");
const { getGuild, setGuild } = require("./database");

function render(template, member) {
  const user = member.user;
  return template
    .replaceAll("{user}", `<@${user.id}>`)
    .replaceAll("{username}", user.username)
    .replaceAll("{server}", member.guild.name)
    .replaceAll("{memberCount}", String(member.guild.memberCount))
    .replaceAll("{tag}", user.tag);
}

async function onMemberJoin(member) {
  const settings = getGuild(member.guild.id);
  if (!settings) return;

  let roleIds;
  try { roleIds = JSON.parse(settings.auto_role_ids || "[]"); } catch { roleIds = []; }
  for (const roleId of roleIds) {
    const role = member.guild.roles.cache.get(roleId);
    if (!role || !role.editable || role.managed) continue;
    try { await member.roles.add(role, "WelcomeBot auto-role"); }
    catch (error) { console.error(`Could not assign role ${roleId} in ${member.guild.id}:`, error.message); }
  }

  if (!settings.welcome_enabled || !settings.welcome_channel_id) return;
  const channel = member.guild.channels.cache.get(settings.welcome_channel_id);
  if (!channel || !channel.isTextBased() || !channel.send) return;
  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setAuthor({ name: `Welcome to ${member.guild.name}`, iconURL: member.guild.iconURL() || undefined })
    .setDescription(render(settings.welcome_message, member))
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setFooter({ text: `Member #${member.guild.memberCount}` })
    .setTimestamp();
  await channel.send({ embeds: [embed], allowedMentions: { users: [member.id], roles: [], everyone: false } }).catch(console.error);
}

async function onMemberLeave(member) {
  const settings = getGuild(member.guild.id);
  if (!settings || !settings.leave_enabled || !settings.leave_channel_id) return;
  const channel = member.guild.channels.cache.get(settings.leave_channel_id);
  if (!channel || !channel.isTextBased() || !channel.send) return;
  const embed = new EmbedBuilder()
    .setColor(0xED4245)
    .setDescription(render(settings.leave_message, member))
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setTimestamp();
  await channel.send({ embeds: [embed], allowedMentions: { parse: [] } }).catch(console.error);
}

async function handleInteraction(interaction) {
  if (!interaction.isChatInputCommand() || !interaction.guildId) return;
  const { commandName } = interaction;
  const sub = interaction.options.getSubcommand(false);
  const settings = getGuild(interaction.guildId) || require("./database").ensureGuild(interaction.guildId);

  if (commandName === "welcome" || commandName === "leave") {
    const prefix = commandName;
    if (sub === "channel") {
      const channel = interaction.options.getChannel("channel", true);
      setGuild(interaction.guildId, `${prefix}_channel_id`, channel.id);
      return interaction.reply({ content: `${prefix === "welcome" ? "Welcome" : "Leave"} channel set to ${channel}.`, ephemeral: true });
    }
    if (sub === "message") {
      const value = interaction.options.getString("text", true);
      setGuild(interaction.guildId, `${prefix}_message`, value);
      return interaction.reply({ content: "Message template saved.", ephemeral: true });
    }
    if (sub === "toggle") {
      const enabled = interaction.options.getBoolean("enabled", true);
      setGuild(interaction.guildId, `${prefix}_enabled`, enabled ? 1 : 0);
      return interaction.reply({ content: `${prefix} messages ${enabled ? "enabled" : "disabled"}.`, ephemeral: true });
    }
  }

  if (commandName === "autorole") {
    let ids;
    try { ids = JSON.parse(settings.auto_role_ids || "[]"); } catch { ids = []; }
    if (sub === "add") {
      const role = interaction.options.getRole("role", true);
      if (role.managed || role.id === interaction.guildId) return interaction.reply({ content: "That role cannot be assigned by the bot.", ephemeral: true });
      if (!ids.includes(role.id)) ids.push(role.id);
      setGuild(interaction.guildId, "auto_role_ids", JSON.stringify(ids));
      return interaction.reply({ content: `Added ${role} to auto-roles. Ensure the bot's highest role is above it.`, ephemeral: true });
    }
    if (sub === "remove") {
      const role = interaction.options.getRole("role", true);
      ids = ids.filter(id => id !== role.id);
      setGuild(interaction.guildId, "auto_role_ids", JSON.stringify(ids));
      return interaction.reply({ content: `Removed ${role} from auto-roles.`, ephemeral: true });
    }
    if (sub === "list") {
      const roles = ids.map(id => interaction.guild.roles.cache.get(id)).filter(Boolean);
      return interaction.reply({ content: roles.length ? roles.join(", ") : "No auto-roles configured.", ephemeral: true, allowedMentions: { parse: [] } });
    }
  }

  if (commandName === "botconfig") {
    const current = getGuild(interaction.guildId) || settings;
    return interaction.reply({
      content: [
        `Welcome: **${current.welcome_enabled ? "ON" : "OFF"}** | Channel: ${current.welcome_channel_id ? `<#${current.welcome_channel_id}>` : "Not set"}`,
        `Leave: **${current.leave_enabled ? "ON" : "OFF"}** | Channel: ${current.leave_channel_id ? `<#${current.leave_channel_id}>` : "Not set"}`,
        `Auto-roles: **${JSON.parse(current.auto_role_ids || "[]").length}**`
      ].join("\n"), ephemeral: true
    });
  }
}

module.exports = { onMemberJoin, onMemberLeave, handleInteraction };
