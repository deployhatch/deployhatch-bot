const { REST, Routes } = require("discord.js");
const config = require("./config");
const { commands } = require("./commands");

if (!config.discordToken) throw new Error("Missing DISCORD_TOKEN");
if (!config.clientId) throw new Error("Missing DISCORD_CLIENT_ID");

const rest = new REST({ version: "10" }).setToken(config.discordToken);
const body = commands.map((command) => command.data.toJSON());

(async () => {
  if (config.guildId) {
    console.log(`Registering ${body.length} guild commands...`);
    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body });
    console.log("Guild commands registered.");
  } else {
    console.log(`Registering ${body.length} global commands...`);
    await rest.put(Routes.applicationCommands(config.clientId), { body });
    console.log("Global commands registered.");
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
