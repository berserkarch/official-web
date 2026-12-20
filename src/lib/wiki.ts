/**
 * Wiki structure: sidebar groups, page URLs, and prev/next order.
 *
 * Pages live in src/content/wiki/ and are served at /wiki/<path>.
 * To add a page, create the file and list its slug in SIDEBAR below
 * (or drop it in an `autogenerate` directory, which lists itself).
 */
import { getCollection, type CollectionEntry } from "astro:content";

type Entry = CollectionEntry<"wiki">;

type SidebarConfig = {
  label: string;
  /** Explicit pages: a slug, or [slug, sidebar label] */
  items?: (string | [string, string])[];
  /** Every page under this directory, grouped by sub-directory */
  autogenerate?: string;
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
  { label: "Containers", items: [["containers/docker", "Docker"]] },
  { label: "Tools and profiles", items: [["tools-and-profiles/berserk", "berserk"]] },
  {
    label: "Keyboard shortcuts",
    items: [
      ["keyboard-shortcuts/hyprland-keybinds", "Hyprland"],
      ["keyboard-shortcuts/i3wm-keybinds", "i3wm"],
      ["keyboard-shortcuts/dwm-keybinds", "DWM"],
      ["keyboard-shortcuts/tmux-keybinds", "tmux"],
    ],
  },
  { label: "Changelogs", autogenerate: "changelogs" },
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

/** Group pages under `dir` by their on-disk sub-directories (original names, for labels) */
function autogenerate(dir: string, entries: Entry[]): NavItem[] {
  type Node = { pages: Entry[]; dirs: Map<string, Node> };
  const root: Node = { pages: [], dirs: new Map() };
  const base = `src/content/wiki/${dir}/`;

  for (const e of entries) {
    const path = e.filePath ?? "";
    if (!path.startsWith(base)) continue;
    const parts = path.slice(base.length).split("/").slice(0, -1);
    let node = root;
    for (const part of parts) {
      if (!node.dirs.has(part)) node.dirs.set(part, { pages: [], dirs: new Map() });
      node = node.dirs.get(part)!;
    }
    node.pages.push(e);
  }

  const build = (node: Node): NavItem[] => {
    const isIndex = (e: Entry) => /(^|\/)index\.mdx?$/.test(e.filePath ?? "");
    const pages = [...node.pages].sort(
      (a, b) =>
        Number(isIndex(b)) - Number(isIndex(a)) ||
        (a.data.sidebar?.order ?? 0) - (b.data.sidebar?.order ?? 0) ||
        labelOf(a).localeCompare(labelOf(b)),
    );
    const links: NavItem[] = pages.map((e) => ({
      type: "link",
      label: labelOf(e),
      href: hrefOf(slugOf(e)),
      slug: slugOf(e),
    }));
    const groups: NavItem[] = [...node.dirs.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, child]) => ({ type: "group", label: name, items: build(child) }));
    return [...links, ...groups];
  };

  return build(root);
}

export async function getSidebar(): Promise<NavGroup[]> {
  const entries = await getWikiEntries();
  const bySlug = new Map(entries.map((e) => [slugOf(e), e]));

  return SIDEBAR.map((group) => {
    if (group.autogenerate) {
      return { type: "group", label: group.label, items: autogenerate(group.autogenerate, entries) };
    }
    const items: NavItem[] = (group.items ?? []).flatMap((item) => {
      const [slug, label] = Array.isArray(item) ? item : [item, undefined];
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
