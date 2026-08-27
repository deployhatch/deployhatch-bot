const {
  Client,
  Collection,
  Events,
  GatewayIntentBits,
  ActivityType,
  MessageFlags,
} = require("discord.js");
const config = require("./config");
const { commands } = require("./commands");
const { registerCommands } = require("./register-commands");

if (!config.discordToken) {
  console.error("Missing DISCORD_TOKEN.");
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection(commands.map((command) => [command.data.name, command]));

client.once(Events.ClientReady, (readyClient) => {
  console.log("============================================================");
  console.log("DEPLOY HATCH BOT - ONLINE");
  console.log(`USER=${readyClient.user.tag}`);
  console.log(`GUILDS=${readyClient.guilds.cache.size}`);
  console.log(`NODE=${process.version}`);
  console.log(`DEPLOYHATCH_API_MODE=${config.apiBaseUrl ? "LIVE" : "SHOWCASE"}`);
  console.log("============================================================");

  readyClient.user.setPresence({
    activities: [{ name: "apps hatch ðŸš€", type: ActivityType.Watching }],
    status: "online",
  });
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`[${interaction.commandName}]`, error);
    const payload = {
      content: "Deploy Hatch Bot hit an unexpected error. Check the deployment logs.",
      flags: MessageFlags.Ephemeral,
    };
    if (interaction.replied || interaction.deferred) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

process.on("unhandledRejection", (error) => console.error("UNHANDLED_REJECTION", error));
process.on("uncaughtException", (error) => console.error("UNCAUGHT_EXCEPTION", error));

async function start() {
  console.log("Registering Deploy Hatch slash commands...");

  await registerCommands();

  console.log("Slash commands registered. Connecting bot...");

  await client.login(config.discordToken);
}

start().catch((error) => {
  console.error("DEPLOY_HATCH_BOT_STARTUP_FAILED");
  console.error(error);
  process.exit(1);
});
