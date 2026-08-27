const config = require("./config");

function headers() {
  const h = { Accept: "application/json", "User-Agent": "DeployHatch-Discord-Bot/1.0" };
  if (config.apiToken) h.Authorization = `Bearer ${config.apiToken}`;
  return h;
}

async function getJson(path, timeoutMs = 4500) {
  if (!config.apiBaseUrl) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `${config.apiBaseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
    const response = await fetch(url, { headers: headers(), signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function health() {
  const target = config.healthUrl || (config.apiBaseUrl ? `${config.apiBaseUrl.replace(/\/$/, "")}/health` : "");
  if (!target) return { configured: false, ok: null, latencyMs: null };
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(target, { headers: headers(), signal: controller.signal });
    return { configured: true, ok: response.ok, status: response.status, latencyMs: Date.now() - started };
  } catch (error) {
    return { configured: true, ok: false, latencyMs: Date.now() - started, error: error.message };
  } finally {
    clearTimeout(timer);
  }
}

async function safe(path) {
  try { return await getJson(path); }
  catch (error) { return { __error: error.message }; }
}

module.exports = {
  health,
  status: () => safe("/bot/status"),
  projects: () => safe("/bot/projects"),
  deployments: () => safe("/bot/deployments"),
  infrastructure: () => safe("/bot/infrastructure"),
};
