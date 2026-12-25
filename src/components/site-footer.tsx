import { getDocsUrl, getReleaseUrl } from "@/lib/utils";
import { appVersion } from "@/lib/version";

export function SiteFooter() {
  const releaseUrl = getReleaseUrl(appVersion);

  return (
    <footer className="border-t">
      <div className="flex flex-col items-center gap-2 px-5 py-4 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        {releaseUrl ? (
          <a
            href={releaseUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            OpenCTFP {appVersion}
          </a>
        ) : (
          <p>OpenCTFP {appVersion}</p>
        )}
        <div className="flex items-center gap-4">
          <a
            href={getDocsUrl()}
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            Docs
          </a>
          <a
            href="https://github.openctfp.uk"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            GitHub
          </a>
          <a
            href="https://discord.openctfp.uk"
            target="_blank"
            rel="noreferrer"
            className="hover:text-foreground"
          >
            Discord
          </a>
          <p>MIT licensed</p>
        </div>
      </div>
    </footer>
  );
}
