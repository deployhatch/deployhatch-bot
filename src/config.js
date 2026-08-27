require("dotenv").config();

function env(name, fallback = "") {
  return (process.env[name] || fallback).trim();
}

module.exports = {
  discordToken: env("DISCORD_TOKEN"),
  clientId: env("DISCORD_CLIENT_ID"),
  guildId: env("DISCORD_GUILD_ID"),
  siteUrl: env("DEPLOYHATCH_SITE_URL", "https://deployhatch.com"),
  dashboardUrl: env("DEPLOYHATCH_DASHBOARD_URL", "https://deployhatch.com/dashboard"),
  docsUrl: env("DEPLOYHATCH_DOCS_URL", "https://deployhatch.com"),
  supportUrl: env("DEPLOYHATCH_SUPPORT_URL", "https://deployhatch.com/support"),
  apiBaseUrl: env("DEPLOYHATCH_API_BASE_URL"),
  apiToken: env("DEPLOYHATCH_API_TOKEN"),
  healthUrl: env("DEPLOYHATCH_HEALTH_URL"),
};
