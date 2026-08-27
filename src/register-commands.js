const { REST, Routes } = require("discord.js");
const config = require("./config");
const { commands } = require("./commands");

async function registerCommands() {
  if (!config.discordToken) {
    throw new Error("Missing DISCORD_TOKEN");
  }

  if (!config.clientId) {
    throw new Error("Missing DISCORD_CLIENT_ID");
  }

  const rest = new REST({ version: "10" }).setToken(config.discordToken);
  const body = commands.map((command) => command.data.toJSON());

  console.log("============================================================");
  console.log("DEPLOY HATCH BOT - COMMAND REGISTRATION");
  console.log(`COMMANDS=${body.length}`);
  console.log(`CLIENT_ID=${config.clientId}`);
  console.log(`MODE=${config.guildId ? "GUILD" : "GLOBAL"}`);

  if (config.guildId) {
    console.log(`GUILD_ID=${config.guildId}`);

    const result = await rest.put(
      Routes.applicationGuildCommands(
        config.clientId,
        config.guildId
      ),
      { body }
    );

    console.log(`REGISTERED=${result.length}`);
    console.log("SLASH_COMMAND_REGISTRATION=PASS");
  } else {
    const result = await rest.put(
      Routes.applicationCommands(config.clientId),
      { body }
    );

    console.log(`REGISTERED=${result.length}`);
    console.log("SLASH_COMMAND_REGISTRATION=PASS");
  }

  console.log("============================================================");
}

if (require.main === module) {
  registerCommands().catch((error) => {
    console.error("SLASH_COMMAND_REGISTRATION=FAIL");
    console.error(error);
    process.exit(1);
  });
}

module.exports = { registerCommands };
