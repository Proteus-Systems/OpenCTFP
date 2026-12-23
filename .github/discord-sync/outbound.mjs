// GitHub -> Discord. Runs on issue events for issues labelled "source: discord".
//  - New comments from maintainers are posted in the forum post
//  - Closing as completed tags the post "fixed", then locks and archives it
//  - Closing as not planned (or another reason) locks and archives it
//  - Reopening unlocks it and removes the "fixed" tag

import { readFileSync } from "node:fs";

import {
  discordClient,
  env,
  FIXED_TAG,
  isDryRun,
  readMarker,
  SOURCE_LABEL,
  truncate,
} from "./lib.mjs";

// Only people with write access get mirrored by default, so randoms on a
// public repo can't post into the Discord server.
const TRUSTED = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);

const event = JSON.parse(readFileSync(env("GITHUB_EVENT_PATH"), "utf8"));
const eventName = env("GITHUB_EVENT_NAME");
const forumId = env("DISCORD_FORUM_ID");
const mirrorAll = env("MIRROR_ALL_COMMENTS", { optional: true }) === "true";
const dryRun = isDryRun();
const discord = discordClient(env("DISCORD_BOT_TOKEN"));

const issue = event.issue;
const marker = readMarker(issue?.body);

if (
  !issue ||
  issue.pull_request ||
  !issue.labels?.some((l) => l.name === SOURCE_LABEL)
) {
  console.log("Not a Discord-synced issue, nothing to do");
} else if (!marker) {
  console.log(`#${issue.number} has no discord-sync marker, nothing to do`);
} else if (eventName === "issue_comment") {
  await onComment(event.comment);
} else if (eventName === "issues" && event.action === "closed") {
  await onClosed();
} else if (eventName === "issues" && event.action === "reopened") {
  await onReopened();
}

// -----------------------------------------------------------------------------

async function send(content) {
  if (dryRun) return console.log(`[dry run] would post: ${content}`);
  // Posting to an archived (but unlocked) thread unarchives it, which is fine.
  await discord("POST", `/channels/${marker.thread}/messages`, {
    content,
    allowed_mentions: { parse: [] },
  });
}

async function updateThread(changes) {
  if (dryRun)
    return console.log(
      `[dry run] would update thread: ${JSON.stringify(changes)}`,
    );
  await discord("PATCH", `/channels/${marker.thread}`, changes);
}

async function fixedTagId() {
  const forum = await discord("GET", `/channels/${forumId}`);
  return forum.available_tags?.find((t) => t.name === FIXED_TAG)?.id ?? null;
}

async function currentTags() {
  const thread = await discord("GET", `/channels/${marker.thread}`);
  return thread.applied_tags ?? [];
}

async function onComment(comment) {
  if (comment.user?.type === "Bot")
    return console.log("Comment from a bot, skipping");
  if (!mirrorAll && !TRUSTED.has(comment.author_association)) {
    return console.log(
      `Comment from ${comment.author_association}, not mirrored`,
    );
  }

  const header = `💬 **${comment.user.login}** on GitHub:\n`;
  const footer = `\n-# [view on GitHub](<${comment.html_url}>)`;
  const room = 2000 - header.length - footer.length;
  await send(header + truncate(comment.body ?? "", room) + footer);
}

async function onClosed() {
  const reason = issue.state_reason;
  const tags = await currentTags();
  const changes = { locked: true, archived: true };

  if (reason === "completed") {
    await send(
      `✅ Closed as fixed on GitHub ([#${issue.number}](<${issue.html_url}>)). Thanks for the report! ` +
        `Check #releases for the version that includes the fix.`,
    );
    const fixed = await fixedTagId();
    // Forum posts can have at most 5 tags.
    if (fixed && !tags.includes(fixed) && tags.length < 5)
      changes.applied_tags = [...tags, fixed];
  } else if (reason === "not_planned") {
    await send(
      `🚫 Closed as not planned on GitHub ([#${issue.number}](<${issue.html_url}>)).`,
    );
  } else {
    await send(
      `🔒 Closed on GitHub ([#${issue.number}](<${issue.html_url}>)).`,
    );
  }

  await updateThread(changes);
}

async function onReopened() {
  const fixed = await fixedTagId();
  const tags = await currentTags();
  const changes = { archived: false, locked: false };
  if (fixed && tags.includes(fixed))
    changes.applied_tags = tags.filter((t) => t !== fixed);

  await updateThread(changes);
  await send(
    `🔁 Reopened on GitHub ([#${issue.number}](<${issue.html_url}>)).`,
  );
}
