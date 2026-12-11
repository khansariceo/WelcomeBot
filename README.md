# WelcomeBot

A free, open-source Discord bot for welcome embeds, leave messages, and automatic role assignment. Settings are stored separately for each server in a local SQLite database.

## Features

- Custom welcome and leave embeds, with member avatar and server details.
- Configure a dedicated text channel for each message type.
- Enable or disable welcome and leave messages independently.
- Automatically assign multiple roles to new members.
- Slash-command configuration with Discord permission defaults.
- SQLite persistence; no external database account required.
- GitHub Actions syntax checks.

## Requirements

- Node.js 20.11 or newer.
- A Discord application and bot created in the [Discord Developer Portal](https://discord.com/developers/applications).
- A host that can keep a Node.js process running and preserve the `data/` directory.

## Setup

1. Create a Discord application, add a Bot, and copy its token. Keep the token private.
2. Under **Bot → Privileged Gateway Intents**, enable **Server Members Intent**.
3. Invite the bot using OAuth2 URL Generator with scopes `bot` and `applications.commands`. Grant View Channels, Send Messages, Embed Links, and Manage Roles (only if using auto-roles).
4. Clone this repository and install dependencies:

   ```bash
   npm install
   ```

5. Copy `.env.example` to `.env` and fill in `DISCORD_TOKEN` and `CLIENT_ID`. Optionally set `GUILD_ID` for fast command registration in a test server.
6. Register commands and start the bot:

   ```bash
   npm run register
   npm start
   ```

Never commit `.env` or share your bot token in chat.

## Slash commands

| Command | Purpose |
| --- | --- |
| `/welcome channel` | Select the welcome text channel |
| `/welcome message` | Set the welcome embed description |
| `/welcome toggle` | Enable or disable welcome messages |
| `/leave channel` | Select the leave text channel |
| `/leave message` | Set the leave embed description |
| `/leave toggle` | Enable or disable leave messages |
| `/autorole add` | Add a role to automatic assignment |
| `/autorole remove` | Remove an automatic role |
| `/autorole list` | List configured automatic roles |
| `/botconfig` | View this server's configuration |

### Message placeholders

- `{user}` — mention the joining or leaving member (leave messages display the username instead of a mention).
- `{username}` — username.
- `{tag}` — Discord username/tag.
- `{server}` — server name.
- `{memberCount}` — current member count.

## Auto-role notes

The bot's role must be higher than every role it assigns in the server's role hierarchy. Discord also requires the bot to have **Manage Roles** permission. Managed and integration roles cannot be assigned.

## Hosting

For 24/7 operation, use a Node.js host that supports a persistent process and persistent disk/storage. The SQLite file is created at `data/welcomebot.sqlite`; ephemeral filesystems may erase server settings on restart or redeploy. Keep the bot token in the host's secret/environment-variable settings, not in source control.

## License

MIT. See [LICENSE](LICENSE).
