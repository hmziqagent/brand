import { describe, expect, it } from "vitest";
import {
  changeSegments,
  dateLabel,
  dragClamp,
  kindsOf,
  ALL_KINDS,
  narrowReleases,
  hasRelease,
  parseChangelog,
  unreleasedChanges,
  changelogPage,
  changelogSummary,
  releaseSummary,
  spotFor,
  type ChangeRelease,
} from "../src/changelog";

const releases: ChangeRelease[] = [
  {
    v: "0.2.0",
    date: "2026-11-03",
    groups: [
      ["Fixed", ["**Paths** with `~` now expand."]],
      ["Changed", [{ text: "Templates map the alias.", sub: ["GLM", "Kimi"] }]],
    ],
  },
  {
    v: "0.1.0",
    date: "2026-10-XX",
    groups: [
      ["Added", ["First release, see [the docs](https://example.com)."]],
      ["CI", ["Builds on tags."]],
    ],
  },
];

describe("dateLabel", () => {
  it("writes the day, or the month alone when the day is a placeholder", () => {
    expect(dateLabel("2026-11-03")).toBe("Nov 3, 2026");
    expect(dateLabel("2026-10-XX")).toBe("Oct 2026");
  });
});

describe("changeSegments", () => {
  it("splits bold, code and links, with runs inside bold", () => {
    expect(changeSegments("**Paths** with `~` now expand.").map((s) => s.kind)).toEqual([
      "bold",
      "text",
      "code",
      "text",
    ]);
    expect(changeSegments("see [the docs](https://example.com).")[1]).toEqual({
      kind: "link",
      value: "the docs",
      href: "https://example.com",
    });
    expect(changeSegments("**a `b`**")[0]?.inner?.map((s) => s.kind)).toEqual(["text", "code"]);
  });
});

describe("narrowReleases", () => {
  it("keeps the matching changes and drops releases with none", () => {
    expect(narrowReleases(releases, "Fixed", "").map((r) => r.v)).toEqual(["0.2.0"]);
    expect(narrowReleases(releases, ALL_KINDS, "kimi")[0]?.groups.map(([k]) => k)).toEqual(["Changed"]);
    expect(narrowReleases(releases, ALL_KINDS, "the docs").map((r) => r.v)).toEqual(["0.1.0"]);
  });

  it("keeps the same change objects, so a spot still finds its change", () => {
    const first = releases[0];
    const item = first?.groups[1]?.[1][0];
    expect(item).toBeDefined();
    const [narrow] = narrowReleases(releases, "Changed", "");
    expect(narrow?.groups[0]?.[1][0]).toBe(item);
    if (item) expect(spotFor({ "0.2.0": { Changed: ["alias"] } }, first, "Changed", item)).toBe("alias");
  });
});

describe("kindsOf and releaseSummary", () => {
  it("orders known kinds first and writes the first change plain", () => {
    expect(kindsOf(releases)).toEqual(["Added", "Changed", "Fixed", "CI"]);
    const first = releases[0];
    expect(first).toBeDefined();
    if (first) expect(releaseSummary(first)).toBe("Paths with ~ now expand.");
  });
});

describe("dragClamp", () => {
  it("holds inside the room, which always takes in where the window started", () => {
    expect(dragClamp(80, -20, 40)).toBe(40);
    expect(dragClamp(-50, -20, 40)).toBe(-20);
    expect(dragClamp(-5, 10, 40)).toBe(0);
  });
});

describe("parseChangelog", () => {
  const markdown = [
    "# Changelog",
    "",
    "Intro text.",
    "",
    "## 0.2.0",
    "",
    "2026-12-20 · Second release",
    "",
    "### Added",
    "",
    "- `parseChangelog` reads this file.",
    "- A long change that wraps",
    "  onto a second line.",
    "",
    "### Fixed",
    "",
    "- Breaking: the bin is `hmziq-brand`.",
    "  - Migrate: run `bunx hmziq-brand check`.",
    "",
    "## 0.1.0",
    "",
    "2026-12-09",
    "",
    "### Added",
    "",
    "- First release.",
  ].join("\n");

  it("reads versions, dates, titles, kinds, wrapped lines and sub-items", () => {
    expect(parseChangelog(markdown)).toEqual([
      {
        v: "0.2.0",
        date: "2026-12-20",
        title: "Second release",
        groups: [
          ["Added", ["`parseChangelog` reads this file.", "A long change that wraps onto a second line."]],
          ["Fixed", [{ text: "Breaking: the bin is `hmziq-brand`.", sub: ["Migrate: run `bunx hmziq-brand check`."] }]],
        ],
      },
      { v: "0.1.0", date: "2026-12-09", groups: [["Added", ["First release."]]] },
    ]);
  });

  it("refuses a release with no date line or no changes", () => {
    expect(() => parseChangelog("## 0.1.0\n\n### Added\n\n- x")).toThrow("YYYY-MM-DD");
    expect(() => parseChangelog("## 0.1.0\n\n2026-12-09\n\nNothing yet.")).toThrow("no changes");
  });
});

describe("parseChangelog on Keep a Changelog", () => {
  const markdown = [
    "# Changelog",
    "",
    "## [Unreleased]",
    "",
    "### Added",
    "",
    "- Something coming.",
    "",
    "## [1.0.0] - 2026-12-09",
    "",
    "_The first stable release_",
    "",
    "### Changed",
    "",
    "- **Breaking:** the command is `hmziq-brand`.",
    "  - Migrate: run `bunx hmziq-brand check`.",
    "",
    "## [0.9.0] - 2026-11-01 [YANKED]",
    "",
    "### Fixed",
    "",
    "* A star bullet.",
    "",
    "[Unreleased]: https://github.com/o/r/compare/v1.0.0...HEAD",
    "[1.0.0]: https://github.com/o/r/compare/v0.9.0...v1.0.0",
  ].join("\n");

  it("reads bracketed versions, dates, an optional title, yanked releases, and skips Unreleased and link references", () => {
    expect(parseChangelog(markdown)).toEqual([
      {
        v: "1.0.0",
        date: "2026-12-09",
        title: "The first stable release",
        groups: [
          [
            "Changed",
            [{ text: "**Breaking:** the command is `hmziq-brand`.", sub: ["Migrate: run `bunx hmziq-brand check`."] }],
          ],
        ],
      },
      { v: "0.9.0", date: "2026-11-01", yanked: true, groups: [["Fixed", ["A star bullet."]]] },
    ]);
  });

  it("gives the Unreleased changes and finds a version", () => {
    expect(unreleasedChanges(markdown)).toEqual([["Added", ["Something coming."]]]);
    expect(hasRelease(markdown, "1.0.0")).toBe(true);
    expect(hasRelease(markdown, "1.1.0")).toBe(false);
  });

  it("refuses a release with no date", () => {
    expect(() => parseChangelog("## [1.0.0]\n\n### Added\n\n- x")).toThrow("YYYY-MM-DD");
  });
});

describe("changelogPage", () => {
  it("opens the newest release and adds counts and filters once there are two releases", () => {
    expect(changelogPage(releases)).toEqual({
      releases,
      open: 1,
      filters: true,
      numbers: [
        ["2", "Releases"],
        ["4", "Changes"],
      ],
    });
    expect(changelogPage(releases.slice(1), { open: 2 })).toEqual({
      releases: releases.slice(1),
      open: 2,
      filters: false,
    });
  });

  it("reads CHANGELOG.md text and takes its own words", () => {
    const page = changelogPage(
      "## 1.0.0\n\n2026-12-09 · One\n\n### Added\n\n- x\n\n## 0.9.0\n\n2026-11-01\n\n### Fixed\n\n- y",
      {
        labels: { release: ["versión", "versiones"], change: ["cambio", "cambios"] },
      },
    );
    expect(page.releases.map((r) => r.v)).toEqual(["1.0.0", "0.9.0"]);
    expect(page.numbers).toEqual([
      ["2", "versiones"],
      ["2", "cambios"],
    ]);
  });
});

describe("changelogSummary", () => {
  it("gives the latest release and the totals", () => {
    expect(changelogSummary(releases)).toEqual({ latest: releases[0], releases: 2, changes: 4 });
    expect(changelogSummary("")).toEqual({ latest: undefined, releases: 0, changes: 0 });
  });
});
