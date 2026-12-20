import { Rss } from "lucide-react";
import DiscordIcon from "./DiscordIcon";
import { DISCORD_URL } from "../lib/links";

const iconClass =
  "inline-flex size-10 items-center justify-center rounded-full border border-hairline-strong text-on-surface-variant transition-all duration-150 hover:border-white/20 hover:bg-surface-container-high hover:text-on-surface active:scale-95";

function XIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="X (Twitter)"
      role="img"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.258 5.63 5.906-5.63zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function GithubIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="GitHub"
      role="img"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.73.083-.73 1.205.085 1.84 1.238 1.84 1.238 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export default function FooterIcons() {
  return (
    <div className="flex gap-2">
      <a
        className={iconClass}
        href="/rss.xml"
        target="_blank"
        rel="noopener noreferrer"
        title="Terminal Log RSS Feed"
      >
        <Rss size={18} aria-label="RSS" />
      </a>
      <a className={iconClass} href={DISCORD_URL} target="_blank" rel="noopener noreferrer" title="Discord">
        <DiscordIcon className="size-[18px]" label="Discord" />
      </a>
      <a className={iconClass} href="https://x.com/thehackersbrain" target="_blank" rel="noopener noreferrer" title="X (Twitter)">
        <XIcon size={16} />
      </a>
      <a className={iconClass} href="https://github.com/thehackersbrain" target="_blank" rel="noopener noreferrer" title="GitHub">
        <GithubIcon size={18} />
      </a>
    </div>
  );
}
