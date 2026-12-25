/**
 * One merged changelog for /wiki/changelog.
 *
 * Reads every chglgen-generated file in src/data/changelogs/ (drop a new one in
 * and it's picked up) and merges their entries into one timeline. Each file is
 * the generator's output as-is:
 *
 *   **Repository:** [berserk-core-src](https://…)
 *   ## December 2026
 *   ### ✨ Features
 *   - **Title** ([abc1234](https://…/commit/…)) - *Author* `2026-12-19 18:19` *(9 files, +66/-782)*
 */

const files = import.meta.glob("../data/changelogs/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** Display name per repository; unknown repos fall back to their own name */
const SOURCES: Record<string, string> = {
  "berserk-core-src": "Core",
  "berserk-extra-src": "Extra",
  "berserk-aur-src": "AUR",
  berserkarch: "ISO",
  "berserk-vm-xfce": "VM image",
  "berserkarch-wiki": "Wiki",
  "official-web": "Website",
  berserker: "Berserker",
};

/** Section heading (emoji stripped) → kind */
const KINDS: Record<string, Kind> = {
  "Breaking Changes": "breaking",
  "Major Changes": "major",
  Features: "feature",
  "Bug Fixes": "fix",
  Dependencies: "update",
  Refactoring: "other",
  Documentation: "other",
  "CI/CD": "other",
  Tests: "other",
  "Other Changes": "other",
};

export type Kind = "breaking" | "major" | "feature" | "fix" | "update" | "other";
export const KIND_LABELS: Record<Kind, string> = {
  breaking: "Breaking",
  major: "Major",
  feature: "Feature",
  fix: "Fix",
  update: "Update",
  other: "Change",
};

export type Change = {
  title: string;
  kind: Kind;
  source: string;
  repoUrl: string;
  hash: string;
  url: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** Identical commits folded into this one */
  count: number;
};

export type Month = { key: string; label: string; changes: Change[] };

const LINE =
  /^- \*\*(.+?)\*\* \(\[([0-9a-f]{7,})\]\(([^)]+)\)\) - \*[^*]+\* `(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}`/;
/** Commits about the changelog itself */
const NOISE = /changelog/i;

function parse(text: string): Change[] {
  const repo = text.match(/\*\*Repository:\*\* \[([^\]]+)\]\(([^)]+)\)/);
  const repoName = repo?.[1] ?? "unknown";
  const repoUrl = (repo?.[2] ?? "").replace(/\.git$/, "");
  const source = SOURCES[repoName] ?? repoName;

  let kind: Kind = "other";
  const out: Change[] = [];
  for (const line of text.split("\n")) {
    if (line.startsWith("### ")) {
      const name = line.slice(4).replace(/^[^A-Za-z]+/, "").trim();
      kind = KINDS[name] ?? "other";
      continue;
    }
    const m = line.match(LINE);
    if (!m || NOISE.test(m[1])) continue;
    out.push({ title: m[1], kind, source, repoUrl, hash: m[2], url: m[3], date: m[4], count: 1 });
  }
  return out;
}

const MONTH = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });

export function getChangelog() {
  const all = Object.values(files)
    .flatMap(parse)
    .sort((a, b) => b.date.localeCompare(a.date));

  const months: Month[] = [];
  for (const c of all) {
    const key = c.date.slice(0, 7);
    let month = months.at(-1);
    if (month?.key !== key) {
      month = { key, label: MONTH.format(new Date(`${key}-01T00:00:00Z`)), changes: [] };
      months.push(month);
    }
    // Fold repeats of the same commit message from the same repo within a month
    const same = month.changes.find((x) => x.source === c.source && x.title === c.title);
    if (same) same.count++;
    else month.changes.push(c);
  }

  const sources = [...new Set(all.map((c) => c.source))].sort(
    (a, b) => all.filter((c) => c.source === b).length - all.filter((c) => c.source === a).length,
  );
  return { months, sources, total: all.length, latest: all[0]?.date };
}
