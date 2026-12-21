/**
 * Wiki structure: sidebar groups, page URLs, and prev/next order.
 *
 * Pages live in src/content/wiki/ and are served at /wiki/<path>.
 * To add a page, create the file and list its slug in SIDEBAR below.
 * Pages built in src/pages/wiki/ instead of the collection go in PAGES.
 */
import { getCollection, type CollectionEntry } from "astro:content";

type Entry = CollectionEntry<"wiki">;

type SidebarConfig = {
  label: string;
  /** A slug, or [slug, sidebar label] */
  items: (string | [string, string])[];
};

/** Wiki pages that are routes of their own rather than collection entries */
const PAGES: Record<string, string> = {
  changelog: "Changelog",
};

const SIDEBAR: SidebarConfig[] = [
  {
    label: "Installation",
    items: [
      "installation/requirements",
      ["installation/virtualbox", "Install on VirtualBox"],
      ["installation/vmware", "Install on VMware"],
      ["installation/install", "Installing the system"],
    ],
  },
  {
    label: "Desktop",
    items: [
      ["desktop/berserker", "Berserker"],
      ["desktop/berserker-settings", "Customising Berserker"],
      ["desktop/dwm", "The DWM edition"],
    ],
  },
  { label: "Containers", items: [["containers/docker", "Docker"]] },
  { label: "Tools and profiles", items: [["tools-and-profiles/berserk", "berserk"]] },
  {
    label: "Keyboard shortcuts",
    items: [
      ["keyboard-shortcuts/berserker-keybinds", "Berserker"],
      ["keyboard-shortcuts/hyprland-keybinds", "Hyprland"],
      ["keyboard-shortcuts/i3wm-keybinds", "i3wm"],
      ["keyboard-shortcuts/dwm-keybinds", "DWM"],
      ["keyboard-shortcuts/tmux-keybinds", "tmux"],
    ],
  },
  { label: "Updates", items: ["changelog"] },
];

export type NavLink = { type: "link"; label: string; href: string; slug: string };
export type NavGroup = { type: "group"; label: string; items: NavItem[] };
export type NavItem = NavLink | NavGroup;

/** URL slug of an entry: its id without a trailing /index */
export const slugOf = (entry: Entry) => entry.id.replace(/(^|\/)index$/, "");
export const hrefOf = (slug: string) => (slug ? `/wiki/${slug}` : "/wiki");

const labelOf = (entry: Entry) => entry.data.sidebar?.label ?? entry.data.title;

export async function getWikiEntries() {
  return (await getCollection("wiki")).filter((e) => !(import.meta.env.PROD && e.data.draft));
}

export async function getSidebar(): Promise<NavGroup[]> {
  const entries = await getWikiEntries();
  const bySlug = new Map(entries.map((e) => [slugOf(e), e]));

  return SIDEBAR.map((group) => {
    const items: NavItem[] = group.items.flatMap((item) => {
      const [slug, label] = Array.isArray(item) ? item : [item, undefined];
      if (PAGES[slug]) return [{ type: "link", label: label ?? PAGES[slug], href: hrefOf(slug), slug }];
      const entry = bySlug.get(slug);
      if (!entry) {
        console.warn(`[wiki] sidebar lists "${slug}", but there is no such page`);
        return [];
      }
      return [{ type: "link", label: label ?? labelOf(entry), href: hrefOf(slug), slug }];
    });
    return { type: "group", label: group.label, items };
  });
}

/** Every link in sidebar order (for prev/next) */
export function flatten(items: NavItem[]): NavLink[] {
  return items.flatMap((i) => (i.type === "link" ? [i] : flatten(i.items)));
}

/** Labels of the groups that lead to `slug` (for breadcrumbs) */
export function trail(items: NavItem[], slug: string, path: string[] = []): string[] | null {
  for (const item of items) {
    if (item.type === "link" && item.slug === slug) return path;
    if (item.type === "group") {
      const found = trail(item.items, slug, [...path, item.label]);
      if (found) return found;
    }
  }
  return null;
}

export const containsSlug = (items: NavItem[], slug: string): boolean =>
  items.some((i) => (i.type === "link" ? i.slug === slug : containsSlug(i.items, slug)));
