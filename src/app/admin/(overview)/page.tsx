import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { getReleaseUrl } from "@/lib/utils";
import { appVersion, gitSha } from "@/lib/version";

export const metadata: Metadata = {
  title: "Overview",
};

export default function AdminPage() {
  const releaseUrl = getReleaseUrl(appVersion);
  return (
    <>
      <PageHeader className="mb-8" title="Overview" />
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex gap-4">
          <dt className="w-20 text-muted-foreground">Version</dt>
          <dd className="font-mono">
            {releaseUrl ? (
              <a
                className="underline underline-offset-4"
                href={releaseUrl}
                rel="noreferrer"
                target="_blank"
              >
                {appVersion}
              </a>
            ) : (
              appVersion
            )}
          </dd>
        </div>
        <div className="flex gap-4">
          <dt className="w-20 text-muted-foreground">Commit</dt>
          <dd className="font-mono">{gitSha}</dd>
        </div>
      </dl>
    </>
  );
}
