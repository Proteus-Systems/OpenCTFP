import "server-only";

export const appVersion = process.env.APP_VERSION || "dev";
export const gitSha = process.env.GIT_SHA?.slice(0, 7) || "unknown";
