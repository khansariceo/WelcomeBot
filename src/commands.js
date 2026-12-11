const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("welcome").setDescription("Configure welcome messages")
    .addSubcommand(s => s.setName("channel").setDescription("Set the welcome channel")
      .addChannelOption(o => o.setName("channel").setDescription("Text channel").addChannelTypes(ChannelType.GuildText).setRequired(true)))
    .addSubcommand(s => s.setName("message").setDescription("Set the welcome message")
      .addStringOption(o => o.setName("text").setDescription("Message; supports placeholders").setRequired(true).setMaxLength(1800)))
    .addSubcommand(s => s.setName("toggle").setDescription("Enable or disable welcome messages")
      .addBooleanOption(o => o.setName("enabled").setDescription("Enable welcome messages").setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName("leave").setDescription("Configure leave messages")
    .addSubcommand(s => s.setName("channel").setDescription("Set the leave channel")
      .addChannelOption(o => o.setName("channel").setDescription("Text channel").addChannelTypes(ChannelType.GuildText).setRequired(true)))
    .addSubcommand(s => s.setName("message").setDescription("Set the leave message")
      .addStringOption(o => o.setName("text").setDescription("Message; supports placeholders").setRequired(true).setMaxLength(1800)))
    .addSubcommand(s => s.setName("toggle").setDescription("Enable or disable leave messages")
      .addBooleanOption(o => o.setName("enabled").setDescription("Enable leave messages").setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder()
    .setName("autorole").setDescription("Configure roles automatically assigned to new members")
    .addSubcommand(s => s.setName("add").setDescription("Add a role to the auto-role list")
      .addRoleOption(o => o.setName("role").setDescription("Role to assign").setRequired(true)))
    .addSubcommand(s => s.setName("remove").setDescription("Remove a role from the auto-role list")
      .addRoleOption(o => o.setName("role").setDescription("Role to remove").setRequired(true)))
    .addSubcommand(s => s.setName("list").setDescription("Show configured auto-roles"))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),
  new SlashCommandBuilder()
    .setName("botconfig").setDescription("Show this server's WelcomeBot configuration")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(c => c.toJSON());

module.exports = { commands };
