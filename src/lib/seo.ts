/** schema.org JSON-LD builders (rendered by Layout's `jsonLd` prop). */
import { DISCORD_URL, REDDIT_URL } from "./links";

export const SITE = "https://berserkarch.org";
const abs = (path: string) => new URL(path, SITE).href;

const ORG_ID = `${SITE}/#organization`;

export const organization = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Berserk Arch",
  url: SITE,
  logo: abs("/apple-touch-icon.png"),
  sameAs: ["https://github.com/berserkarch", "https://gitlab.com/berserkarch", REDDIT_URL, DISCORD_URL],
};

export const website = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "Berserk Arch",
  url: SITE,
  publisher: { "@id": ORG_ID },
};

export const distro = {
  "@type": "SoftwareApplication",
  name: "Berserk Arch",
  applicationCategory: "OperatingSystem",
  operatingSystem: "Linux",
  description:
    "Berserk Arch is a rolling, Arch-based Linux distro for pentesting and development: current packages, preconfigured desktops, and security tools one command away, in a VM or on hardware.",
  url: SITE,
  downloadUrl: abs("/download"),
  screenshot: abs("/images/xfce4.png"),
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": ORG_ID },
};

/** Trail of [name, path] pairs, ending with the current page */
export const breadcrumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

export const blogPosting = (p: { title: string; description: string; path: string; published: Date; author: string; tags?: string[] }) => ({
  "@type": "BlogPosting",
  headline: p.title,
  description: p.description,
  url: abs(p.path),
  mainEntityOfPage: abs(p.path),
  datePublished: p.published.toISOString(),
  author: { "@type": "Person", name: p.author.replace(/\s*\(.*\)$/, "") },
  publisher: { "@id": ORG_ID },
  image: abs("/og-image.png"),
  keywords: p.tags?.join(", "),
});

export const techArticle = (p: { title: string; description?: string; path: string; section?: string }) => ({
  "@type": "TechArticle",
  headline: p.title,
  description: p.description,
  url: abs(p.path),
  mainEntityOfPage: abs(p.path),
  articleSection: p.section,
  publisher: { "@id": ORG_ID },
  image: abs("/og-image.png"),
});
