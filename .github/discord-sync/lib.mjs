// Shared helpers for the Discord <-> GitHub bug sync.
// No dependencies: Node 22's built-in fetch only.

const DISCORD_API = "https://discord.com/api/v10";
const GITHUB_API = "https://api.github.com";
const DISCORD_EPOCH = 1420070400000n;

export const SOURCE_LABEL = "source: discord";
export const TRIAGE_LABEL = "status: needs-triage";
export const DEFAULT_TYPE_LABEL = "type: bug";
export const FIXED_TAG = "fixed";

export function env(name, { optional = false } = {}) {
  const value = process.env[name]?.trim() ?? "";
  if (!value && !optional) throw new Error(`Missing required env var ${name}`);
  return value;
}

export const isDryRun = () => env("DRY_RUN", { optional: true }) === "true";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, init, service, attempt = 0) {
  const res = await fetch(url, init);

  // Discord 429 and GitHub secondary rate limits both say how long to wait.
  const retryAfter = res.headers.get("retry-after");
  if (
    (res.status === 429 || (res.status === 403 && retryAfter)) &&
    attempt < 5
  ) {
    let seconds = Number(retryAfter) || 1;
    if (res.status === 429) {
      const body = await res
        .clone()
        .json()
        .catch(() => ({}));
      if (typeof body.retry_after === "number") seconds = body.retry_after;
    }
    console.log(`${service} rate limited, waiting ${seconds}s`);
    await sleep(Math.ceil(seconds * 1000) + 250);
    return request(url, init, service, attempt + 1);
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const error = new Error(
      `${service} ${init.method} ${url} -> ${res.status}: ${text.slice(0, 500)}`,
    );
    error.status = res.status;
    throw error;
  }

  if (res.status === 204) return null;
  return res.json();
}

/** Discord REST client: discord("GET", "/channels/123") */
export function discordClient(token) {
  const headers = {
    Authorization: `Bot ${token}`,
    "Content-Type": "application/json",
    "User-Agent":
      "DiscordBot (https://github.com/Proteus-Systems/OpenCTFP, 1.0)",
  };
  return (method, path, body) =>
    request(
      `${DISCORD_API}${path}`,
      {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      "Discord",
    );
}

/** GitHub REST client. "{repo}" in the path is replaced with owner/name. */
export function githubClient(token, repo) {
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
    "User-Agent": "openctfp-discord-sync",
  };
  const call = (method, path, body) =>
    request(
      `${GITHUB_API}${path.replace("{repo}", repo)}`,
      {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      "GitHub",
    );

  /** Fetch every page of a list endpoint. */
  call.paginate = async (path) => {
    const results = [];
    const sep = path.includes("?") ? "&" : "?";
    for (let page = 1; ; page++) {
      const batch = await call("GET", `${path}${sep}per_page=100&page=${page}`);
      results.push(...batch);
      if (batch.length < 100) return results;
    }
  };

  return call;
}

// --- Issue body marker -------------------------------------------------------
// Each synced issue carries a hidden comment linking it to its forum post:
//   <!-- discord-sync {"thread":"123","last":"456"} -->
// "last" is the newest Discord message already copied to GitHub.

const MARKER_RE = /<!-- discord-sync (\{[^}]*\}) -->/;

export function readMarker(body) {
  const match = body?.match(MARKER_RE);
  if (!match) return null;
  try {
    const data = JSON.parse(match[1]);
    return /^\d+$/.test(data.thread ?? "") ? data : null;
  } catch {
    return null;
  }
}

export function writeMarker(body, data) {
  const tag = `<!-- discord-sync ${JSON.stringify(data)} -->`;
  return MARKER_RE.test(body ?? "")
    ? body.replace(MARKER_RE, tag)
    : `${body ?? ""}\n\n${tag}`;
}

// --- Text helpers ------------------------------------------------------------

/**
 * Make Discord text safe to post on GitHub: no fake sync markers, no
 * @mentions that would ping GitHub users.
 */
export function forGitHub(text) {
  return (text ?? "")
    .replaceAll("<!--", "&lt;!--")
    .replace(/@(?=[A-Za-z0-9-])/g, "@​");
}

export function truncate(text, max, suffix = "…") {
  if (text.length <= max) return text;
  return text.slice(0, max - suffix.length) + suffix;
}

export const byId = (a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1);

export function snowflakeDate(id) {
  return new Date(Number((BigInt(id) >> 22n) + DISCORD_EPOCH));
}

export function displayName(user) {
  return user?.global_name || user?.username || "unknown";
}

export function postUrl(guildId, threadId) {
  return `https://discord.com/channels/${guildId}/${threadId}`;
}
