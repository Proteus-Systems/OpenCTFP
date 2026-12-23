// Discord -> GitHub. Runs on a schedule.
//  1. New posts in the bug forum become GitHub issues (title, first message,
//     attachments, reporter, forum tags mapped to labels).
//  2. New replies in synced posts become issue comments.

import {
  byId,
  DEFAULT_TYPE_LABEL,
  discordClient,
  displayName,
  env,
  FIXED_TAG,
  forGitHub,
  githubClient,
  isDryRun,
  postUrl,
  readMarker,
  snowflakeDate,
  SOURCE_LABEL,
  TRIAGE_LABEL,
  truncate,
  writeMarker,
} from "./lib.mjs";

const PINNED_FLAG = 1 << 1;
// Default messages and replies. Joins, pins, renames etc. are skipped.
const USER_MESSAGE_TYPES = new Set([0, 19]);

const discord = discordClient(env("DISCORD_BOT_TOKEN"));
const github = githubClient(env("GITHUB_TOKEN"), env("GITHUB_REPOSITORY"));
const guildId = env("DISCORD_GUILD_ID");
const forumId = env("DISCORD_FORUM_ID");
const sinceRaw = env("SYNC_SINCE", { optional: true });
const since = sinceRaw ? new Date(sinceRaw) : null;
const dryRun = isDryRun();

if (since && Number.isNaN(since.getTime())) {
  throw new Error(`SYNC_SINCE is not a valid date: ${sinceRaw}`);
}
if (dryRun) console.log("DRY RUN: nothing will be written");

const me = await discord("GET", "/users/@me");
const forum = await discord("GET", `/channels/${forumId}`);
const tagNames = new Map(
  (forum.available_tags ?? []).map((t) => [t.id, t.name]),
);
const repoLabels = new Set(
  (await github.paginate("/repos/{repo}/labels")).map((l) => l.name),
);

for (const label of [SOURCE_LABEL, TRIAGE_LABEL, DEFAULT_TYPE_LABEL]) {
  if (!repoLabels.has(label))
    console.warn(`Label "${label}" doesn't exist in the repo, skipping it`);
}

// Issues already linked to a forum post, keyed by thread id.
const synced = new Map();
const labelQuery = encodeURIComponent(SOURCE_LABEL);
for (const issue of await github.paginate(
  `/repos/{repo}/issues?labels=${labelQuery}&state=all`,
)) {
  const marker = readMarker(issue.body);
  if (marker && !issue.pull_request)
    synced.set(marker.thread, { issue, marker });
}

const { threads } = await discord("GET", `/guilds/${guildId}/threads/active`);
const posts = threads.filter((t) => t.parent_id === forumId).sort(byId);
console.log(
  `${posts.length} active post(s), ${synced.size} already-synced issue(s)`,
);

let failures = 0;
for (const post of posts) {
  try {
    if (post.flags & PINNED_FLAG) continue;
    if (since && snowflakeDate(post.id) < since) continue;

    const existing = synced.get(post.id);
    const linked = existing ?? (await createIssue(post));
    if (linked) await syncReplies(post, linked);
  } catch (error) {
    failures++;
    console.error(`Post ${post.id} ("${post.name}") failed:`, error.message);
  }
}

if (failures) {
  console.error(`${failures} post(s) failed`);
  process.exitCode = 1;
}

// -----------------------------------------------------------------------------

function labelsFor(post) {
  const fromTags = (post.applied_tags ?? [])
    .map((id) => tagNames.get(id))
    .filter((name) => name && name !== FIXED_TAG && repoLabels.has(name));

  const labels = new Set([...fromTags, SOURCE_LABEL, TRIAGE_LABEL]);
  if (![...labels].some((l) => l.startsWith("type:")))
    labels.add(DEFAULT_TYPE_LABEL);
  return [...labels].filter((l) => repoLabels.has(l));
}

function attachmentList(message) {
  const files = message?.attachments ?? [];
  if (!files.length) return "";
  const lines = files.map((f) => `- [${forGitHub(f.filename)}](${f.url})`);
  return `\n\n**Attachments** (Discord links expire, open the post if they've stopped working)\n${lines.join("\n")}`;
}

async function createIssue(post) {
  const starter = await discord(
    "GET",
    `/channels/${post.id}/messages/${post.id}`,
  ).catch((error) => {
    if (error.status === 404) return null; // first message was deleted
    throw error;
  });

  const reporter = forGitHub(
    displayName(starter?.author ?? { id: post.owner_id }),
  );
  const link = postUrl(guildId, post.id);
  let content = forGitHub(starter?.content ?? "");
  if (starter && !content && !starter.attachments?.length) {
    content =
      "_(No text. If this keeps happening, check the bot's Message Content intent.)_";
  }

  const body = writeMarker(
    [
      `**Reported on Discord by ${reporter}** · [view post](${link})`,
      "",
      truncate(content || "_(The first message was deleted.)_", 60000),
    ].join("\n") + attachmentList(starter),
    { thread: post.id, last: post.id },
  );

  const title = truncate(post.name, 256);
  const labels = labelsFor(post);

  if (dryRun) {
    console.log(
      `[dry run] would create issue "${title}" with labels ${labels.join(", ")}`,
    );
    return null;
  }

  const issue = await github("POST", "/repos/{repo}/issues", {
    title,
    body,
    labels,
  });
  console.log(`Created #${issue.number} from post ${post.id}`);

  await discord("POST", `/channels/${post.id}/messages`, {
    content: `📋 Tracked on GitHub as [#${issue.number}](<${issue.html_url}>). Updates will be posted here.`,
    allowed_mentions: { parse: [] },
  });

  return { issue, marker: readMarker(issue.body) };
}

async function syncReplies(post, linked) {
  const { issue } = linked;
  let marker = linked.marker;
  let after = marker.last ?? post.id;

  for (;;) {
    const batch = await discord(
      "GET",
      `/channels/${post.id}/messages?after=${after}&limit=100`,
    );
    if (!batch.length) return;
    batch.sort(byId);

    for (const message of batch) {
      const fromUser =
        message.author?.id !== me.id &&
        !message.author?.bot &&
        USER_MESSAGE_TYPES.has(message.type);

      if (fromUser) {
        const text = truncate(forGitHub(message.content), 60000);
        const comment =
          `**${forGitHub(displayName(message.author))}** replied on Discord:\n\n` +
          (text || "_(no text)_") +
          attachmentList(message);

        if (dryRun) {
          console.log(
            `[dry run] would comment on #${issue.number} from message ${message.id}`,
          );
        } else {
          try {
            await github(
              "POST",
              `/repos/{repo}/issues/${issue.number}/comments`,
              { body: comment },
            );
          } catch (error) {
            // Locked conversations can't take comments, so don't retry forever.
            if (error.status !== 403) throw error;
            console.warn(
              `#${issue.number} is locked, skipping message ${message.id}`,
            );
          }
        }
      }

      after = message.id;
      marker = { ...marker, last: after };
      // Save progress straight after each copied reply, so a crash never
      // posts the same reply twice.
      if (fromUser) await saveMarker(issue, marker);
    }

    // Also move past skipped messages (bot posts, joins) at the end of a batch.
    await saveMarker(issue, marker);
    if (batch.length < 100) return;
  }
}

async function saveMarker(issue, marker) {
  if (dryRun || readMarker(issue.body)?.last === marker.last) return;
  issue.body = writeMarker(issue.body, marker);
  await github("PATCH", `/repos/{repo}/issues/${issue.number}`, {
    body: issue.body,
  });
}
