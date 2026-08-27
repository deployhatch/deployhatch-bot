# Deploy Hatch Bot

A live Discord bot designed to showcase Deploy Hatch by being hosted on Deploy Hatch itself.

## What it does

- `/deployhatch` — polished product overview
- `/status` — bot + Deploy Hatch health
- `/project` — project/runtime showcase
- `/deployment` — deployment status, commit, runtime, worker, URL
- `/infrastructure` — worker/region/capacity showcase
- `/commands` — command guide
- `/invite` — Deploy Hatch links

The bot supports **two modes**:

1. **Showcase mode** (zero Deploy Hatch API required): useful, truthful demo cards based on configured bot/runtime state.
2. **Live API mode**: set `DEPLOYHATCH_API_BASE_URL` and optionally `DEPLOYHATCH_API_TOKEN`. The bot will attempt read-only endpoints:
   - `GET /health`
   - `GET /bot/status`
   - `GET /bot/projects`
   - `GET /bot/deployments`
   - `GET /bot/infrastructure`

This intentionally does **not** invent a Deploy Hatch public API. Wire these routes to a read-only bridge/API when available.

## Quick start

```bash
cp .env.example .env
npm install
npm run commands
npm start
```

For fast testing, set `DISCORD_GUILD_ID`; guild commands update immediately. Remove it and run `npm run commands` again for global commands.

## Discord application

Create an app in the Discord Developer Portal, add a Bot, copy the token, and use the `bot` + `applications.commands` scopes when installing it. This bot only needs basic server access to respond to slash commands.

## Deploy Hatch settings

Recommended project values:

- Runtime: `discord-node`
- Install: `npm install`
- Build: *(blank)*
- Start: `npm start`

Add the environment variables from `.env.example` in Deploy Hatch. Do **not** commit `.env`.

## Video flow

1. Show the Git repository.
2. Import it into Deploy Hatch.
3. Show runtime detection/config.
4. Deploy.
5. Show live Deploy Hatch logs.
6. Open Discord and run `/deployhatch`.
7. Run `/status`.
8. Run `/deployment`.
9. Run `/infrastructure`.
10. End on the dashboard and explain that the bot you're interacting with is running on Deploy Hatch.
