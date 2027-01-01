import { getDocsUrl, getReleaseUrl } from "@/lib/utils";
import { appVersion } from "@/lib/version";

export function SiteFooter() {
  const releaseUrl = getReleaseUrl(appVersion);

  return (
    <footer className="border-t">
      <div className="flex flex-col items-center gap-2 px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        {releaseUrl ? (
          <a
            className="hover:text-foreground"
            href={releaseUrl}
            rel="noreferrer"
            target="_blank"
          >
            OpenCTFP {appVersion}
          </a>
        ) : (
          <p>OpenCTFP {appVersion}</p>
        )}
        <div className="flex items-center gap-4">
          <a
            className="hover:text-foreground"
            href={getDocsUrl()}
            rel="noreferrer"
            target="_blank"
          >
            Docs
          </a>
          <a
            className="hover:text-foreground"
            href="https://github.openctfp.uk"
            rel="noreferrer"
            target="_blank"
          >
            GitHub
          </a>
          <a
            className="hover:text-foreground"
            href="https://discord.openctfp.uk"
            rel="noreferrer"
            target="_blank"
          >
            Discord
          </a>
          <p>MIT licensed</p>
        </div>
      </div>
    </footer>
  );
}
