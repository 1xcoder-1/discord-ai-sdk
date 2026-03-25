# Discord Gemini Express TypeScript

This project is a small Express server that connects Discord slash commands to the Gemini API.

When someone runs `/chat` in Discord:

1. Discord sends an interaction request to this server.
2. The server verifies the request with your Discord public key.
3. The server reads the `message` option from the slash command.
4. The server sends that text to Gemini.
5. The server returns the Gemini reply back to Discord.

This project is not a normal website UI. The main result appears inside Discord, not in your browser.

## What You Need

Before testing the bot, you need:

- A Discord application
- A Discord bot inside that application
- A Discord server where you can test the bot
- A Gemini API key
- A public URL for your local app, such as ngrok

## Environment Variables

Create a `.env` file in the project root.

Use this format:

```env
PORT=3000
DISCORD_PUBLIC_KEY=your_discord_public_key
DISCORD_APPLICATION_ID=your_discord_application_id
DISCORD_BOT_TOKEN=your_discord_bot_token
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

## Where To Get Each Value

### `DISCORD_PUBLIC_KEY`

This is used to verify that interaction requests really came from Discord.

How to get it:

1. Open `https://discord.com/developers/applications`
2. Select your application
3. Open `General Information`
4. Copy the `Public Key`

### `DISCORD_APPLICATION_ID`

This is your app ID.

How to get it:

1. Open `https://discord.com/developers/applications`
2. Select your application
3. Open `General Information`
4. Copy `Application ID`

### `DISCORD_BOT_TOKEN`

This is used to register slash commands and work with the Discord API.

How to get it:

1. Open `https://discord.com/developers/applications`
2. Select your application
3. Open `Bot`
4. If needed, click `Add Bot`
5. In the token area, click `View Token` or `Reset Token`
6. Copy the token immediately

Important:

- Keep this token secret.
- If you click `Reset Token`, the old token stops working.

### `GEMINI_API_KEY`

This is used to send prompts to Gemini.

Get it from Google AI Studio and paste it into `.env`.

### `GUILD_ID`

This is your Discord server ID. It is used when registering the slash command for one server.

How to get it:

1. Open Discord
2. Go to `User Settings`
3. Open `Advanced`
4. Turn on `Developer Mode`
5. Right-click your server in the left sidebar
6. Click `Copy Server ID`

Important:

- `GUILD_ID` is your server ID
- it is not your bot ID
- it is not your application ID
- it is not your user ID

## Full Setup From Scratch

### 1. Create a Discord application

1. Open `https://discord.com/developers/applications`
2. Click `New Application`
3. Give it a name
4. Save it

### 2. Add a bot to the application

1. Open your application
2. Go to `Bot`
3. Click `Add Bot` if Discord asks
4. Copy the bot token

### 3. Create a Discord server

If you are using a fresh Discord account, create your own server first:

1. Open Discord
2. Click the `+` button in the left sidebar
3. Choose `Create My Own`
4. Enter a server name
5. Click `Create`

### 4. Copy your server ID

1. Turn on `Developer Mode`
2. Right-click your server
3. Click `Copy Server ID`

Save that value because you will need it as `GUILD_ID`.

### 5. Invite the bot to your server

1. In the Developer Portal, open your application
2. Go to `OAuth2`
3. Open `URL Generator`
4. Select these scopes:
   - `bot`
   - `applications.commands`
5. Select basic bot permissions such as:
   - `View Channels`
   - `Send Messages`
6. Copy the generated URL
7. Open the URL in your browser
8. Choose your server
9. Authorize the bot

### 6. Register the slash command

This project expects a slash command named `chat` with a required string option named `message`.

Open PowerShell and run this command with your real values:

```powershell
$APP_ID="YOUR_APPLICATION_ID"
$GUILD_ID="YOUR_GUILD_ID"
$BOT_TOKEN="YOUR_BOT_TOKEN"

$headers = @{
  Authorization = "Bot $BOT_TOKEN"
  "User-Agent" = "MyDiscordBot/1.0"
}

$body = @{
  name = "chat"
  description = "Talk to Gemini"
  type = 1
  options = @(
    @{
      name = "message"
      description = "What you want to ask"
      type = 3
      required = $true
    }
  )
} | ConvertTo-Json -Depth 10

Invoke-RestMethod -Method Post `
  -Uri "https://discord.com/api/v10/applications/$APP_ID/guilds/$GUILD_ID/commands" `
  -Headers $headers `
  -ContentType "application/json" `
  -Body $body
```

If successful, Discord returns command details and `/chat` appears in your server.

## Run The Project

Install dependencies:

```powershell
npm install
```

Start the development server:

```powershell
npm.cmd run dev
```

Open this in your browser:

```text
http://localhost:3000/
```

You should see:

```json
{"name":"discord-gemini-express-ts","status":"ok"}
```

That only means the local server is running. The actual bot reply happens in Discord.

## Expose Localhost With ngrok

Discord cannot call `localhost` directly. You need a public HTTPS URL.

Run:

```powershell
ngrok http 3000
```

ngrok gives you a URL like:

```text
https://abc123.ngrok-free.app
```

## Set The Discord Interactions Endpoint

In the Discord Developer Portal:

1. Open your application
2. Find `Interactions Endpoint URL`
3. Paste:

```text
https://your-ngrok-url/interactions
```

Example:

```text
https://abc123.ngrok-free.app/interactions
```

If the app is running and `DISCORD_PUBLIC_KEY` is correct, Discord should accept the endpoint.

## Test The Bot

In your Discord server, run:

```text
/chat message: hello
```

Expected result:

1. Discord sends the interaction to your app
2. Your app verifies the request
3. Gemini generates a reply
4. Discord shows the reply in chat

## Common Problems

### The browser URL does not show a full app

This is normal. The project is a backend server, not a website UI.

The root URL only shows a small JSON status response.

### `Unknown Guild`

Your `GUILD_ID` is wrong. Copy the server ID again with Developer Mode enabled.

### `Missing Access`

Usually means:

- the bot is not invited to the server
- you used the wrong application ID
- you used the wrong server ID
- you did not include `applications.commands` when inviting the bot

### Discord rejects the interactions endpoint

Usually means:

- `DISCORD_PUBLIC_KEY` is wrong
- the server is not running
- ngrok is not running
- the endpoint URL does not end with `/interactions`

### `/chat` does not appear

Usually means:

- the slash command was not registered
- the bot was not invited with `applications.commands`
- the command was registered for a different server

## Project Files

- [src/index.ts](c:/Users/coder/Documents/Playground/whatsapp-gemini-express-ts/src/index.ts) handles the Express routes and interaction response flow
- [src/discord.ts](c:/Users/coder/Documents/Playground/whatsapp-gemini-express-ts/src/discord.ts) verifies Discord requests and reads the slash command data
- [src/gemini.ts](c:/Users/coder/Documents/Playground/whatsapp-gemini-express-ts/src/gemini.ts) sends the prompt to Gemini
- [src/config.ts](c:/Users/coder/Documents/Playground/whatsapp-gemini-express-ts/src/config.ts) loads environment variables

## Quick Summary

1. Create a Discord app
2. Add a bot
3. Create a Discord server
4. Copy `DISCORD_PUBLIC_KEY`
5. Copy `DISCORD_APPLICATION_ID`
6. Copy `DISCORD_BOT_TOKEN`
7. Copy `GUILD_ID`
8. Fill `.env`
9. Invite the bot to your server
10. Register `/chat`
11. Run the app
12. Run ngrok
13. Set the interactions endpoint
14. Test `/chat message: hello`
