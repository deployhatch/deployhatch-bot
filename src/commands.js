const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const os = require("node:os");
const config = require("./config");
const dh = require("./deployhatch");

const BRAND = 0xF59E0B;

function embed(title, description) {
  return new EmbedBuilder()
    .setColor(BRAND)
    .setTitle(title)
    .setDescription(description)
    .setFooter({ text: "Deploy Hatch • Ship it. Hatch it." })
    .setTimestamp();
}

function links() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel("Deploy Hatch").setStyle(ButtonStyle.Link).setURL(config.siteUrl),
    new ButtonBuilder().setLabel("Dashboard").setStyle(ButtonStyle.Link).setURL(config.dashboardUrl),
    new ButtonBuilder().setLabel("Support").setStyle(ButtonStyle.Link).setURL(config.supportUrl),
  );
}

function value(v, fallback = "—") {
  return v === undefined || v === null || v === "" ? fallback : String(v);
}

const commands = [
  {
    data: new SlashCommandBuilder()
      .setName("deployhatch")
      .setDescription("See what Deploy Hatch does"),
    async execute(interaction) {
      const e = embed(
        "🐣 Deploy Hatch",
        "Deploy apps and background workers from GitHub without babysitting infrastructure.\n\nThis bot is itself a Deploy Hatch showcase workload."
      ).addFields(
        { name: "🚀 Deploy", value: "Connect a repository, configure the runtime, and ship.", inline: true },
        { name: "📜 Operate", value: "Deployment history, lifecycle controls, logs, health, and recovery.", inline: true },
        { name: "🌐 Publish", value: "Public HTTPS deployment URLs for supported web workloads.", inline: true },
        { name: "🤖 Background workloads", value: "Run Discord bots and other long-lived workers without HTTP ingress.", inline: true },
        { name: "🧱 Isolation", value: "Docker-backed workload isolation and worker scheduling.", inline: true },
        { name: "🎬 Meta demo", value: "The Discord bot answering you can be deployed by Deploy Hatch.", inline: true },
      );
      await interaction.reply({ embeds: [e], components: [links()] });
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName("status")
      .setDescription("Check the Deploy Hatch bot and platform connection"),
    async execute(interaction) {
      await interaction.deferReply();
      const health = await dh.health();
      const live = await dh.status();
      const apiMode = Boolean(config.apiBaseUrl);
      const platform = health.configured
        ? (health.ok ? `🟢 Healthy${health.latencyMs != null ? ` • ${health.latencyMs}ms` : ""}` : "🔴 Unreachable")
        : "⚪ Health endpoint not configured";
      const api = !apiMode ? "Showcase mode" : live?.__error ? `API error: ${live.__error}` : "Live API connected";

      const e = embed("Deploy Hatch Status", "Runtime and integration health.")
        .addFields(
          { name: "Discord", value: `🟢 Connected • ${Math.max(0, Math.round(interaction.client.ws.ping))}ms`, inline: true },
          { name: "Deploy Hatch", value: platform, inline: true },
          { name: "Data mode", value: api, inline: true },
          { name: "Bot uptime", value: formatDuration(process.uptime()), inline: true },
          { name: "Node.js", value: process.version, inline: true },
          { name: "Host", value: os.hostname(), inline: true },
        );
      if (live && !live.__error && apiMode) {
        e.addFields({ name: "Live platform data", value: "```json\n" + JSON.stringify(live, null, 2).slice(0, 900) + "\n```" });
      }
      await interaction.editReply({ embeds: [e], components: [links()] });
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName("project")
      .setDescription("Show a Deploy Hatch project example"),
    async execute(interaction) {
      await interaction.deferReply();
      const live = await dh.projects();
      const first = Array.isArray(live) ? live[0] : live?.projects?.[0];
      const e = embed("Deploy Hatch Project", first ? "Live project data from Deploy Hatch." : "Showcase of the project model used by Deploy Hatch.")
        .addFields(
          { name: "Project", value: value(first?.name, "Deploy Hatch Bot"), inline: true },
          { name: "Runtime", value: value(first?.runtime, "discord-node"), inline: true },
          { name: "Repository", value: value(first?.repository, "Your GitHub repository"), inline: true },
          { name: "Branch", value: value(first?.branch, "main"), inline: true },
          { name: "Environment", value: value(first?.environment, "production"), inline: true },
          { name: "Lifecycle", value: "Deploy • logs • stop • restart • redeploy", inline: true },
        );
      await interaction.editReply({ embeds: [e], components: [links()] });
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName("deployment")
      .setDescription("Show the latest Deploy Hatch deployment"),
    async execute(interaction) {
      await interaction.deferReply();
      const live = await dh.deployments();
      const d = Array.isArray(live) ? live[0] : live?.deployments?.[0];
      const e = embed("Latest Deployment", d ? "Live deployment data." : "Deployment lifecycle showcase.")
        .addFields(
          { name: "Status", value: value(d?.status, "🟢 running"), inline: true },
          { name: "Runtime", value: value(d?.runtime, "discord-node"), inline: true },
          { name: "Region", value: value(d?.region, "us-east"), inline: true },
          { name: "Commit", value: value(d?.commit_sha || d?.commit, "latest Git revision").slice(0, 12), inline: true },
          { name: "Worker", value: value(d?.worker_id, "scheduled worker"), inline: true },
          { name: "Exit code", value: value(d?.exit_code, "n/a while running"), inline: true },
          { name: "Public URL", value: value(d?.deployment_url, "Background workers do not require HTTP ingress."), inline: false },
        );
      await interaction.editReply({ embeds: [e], components: [links()] });
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName("infrastructure")
      .setDescription("Show Deploy Hatch worker infrastructure"),
    async execute(interaction) {
      await interaction.deferReply();
      const live = await dh.infrastructure();
      const workers = Array.isArray(live) ? live : live?.workers;
      const e = embed("Deploy Hatch Infrastructure", workers?.length ? "Live worker data." : "Infrastructure capabilities showcase.");
      if (workers?.length) {
        for (const w of workers.slice(0, 6)) {
          e.addFields({
            name: `${w.status === "online" ? "🟢" : "⚪"} ${value(w.id, "worker")}`,
            value: `Region: **${value(w.region, "unknown")}**\nContainers: **${value(w.running_containers, "?")}/${value(w.max_containers, "?")}**\nHealth: **${value(w.health_score, "?")}**`,
            inline: true,
          });
        }
      } else {
        e.addFields(
          { name: "Scheduling", value: "Workers claim queued deployments and advertise capacity.", inline: true },
          { name: "Health", value: "Heartbeats and worker health support operational visibility.", inline: true },
          { name: "Recovery", value: "Workers reconcile and adopt eligible containers after restart.", inline: true },
          { name: "Isolation", value: "Deployments run as isolated Docker workloads.", inline: true },
          { name: "Regions", value: "Worker metadata tracks deployment region.", inline: true },
          { name: "Capacity", value: "CPU, memory, and container capacity inform scheduling.", inline: true },
        );
      }
      await interaction.editReply({ embeds: [e], components: [links()] });
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName("commands")
      .setDescription("List Deploy Hatch Bot commands"),
    async execute(interaction) {
      const e = embed("Deploy Hatch Bot Commands", [
        "`/deployhatch` — product overview",
        "`/status` — bot/platform health",
        "`/project` — project/runtime showcase",
        "`/deployment` — latest deployment",
        "`/infrastructure` — workers and capacity",
        "`/invite` — Deploy Hatch links",
        "`/commands` — this guide",
      ].join("\n"));
      await interaction.reply({ embeds: [e], components: [links()], ephemeral: true });
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName("invite")
      .setDescription("Get Deploy Hatch links"),
    async execute(interaction) {
      await interaction.reply({
        embeds: [embed("Try Deploy Hatch", "Connect a GitHub project, deploy it, and manage its lifecycle from one dashboard.")],
        components: [links()],
      });
    },
  },
];

function formatDuration(seconds) {
  const s = Math.floor(seconds);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  return [days && `${days}d`, hours && `${hours}h`, `${minutes}m`].filter(Boolean).join(" ");
}

module.exports = { commands };
