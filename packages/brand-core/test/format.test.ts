import { describe, expect, it } from "vitest";
import { formatDate as formatDateFromApp, relativeDate } from "../src/app/format";
import { formatDate, isoDate } from "../src/format";
import { dateLabel } from "../src/changelog";

const now = new Date("2026-10-01T12:00:00Z");

describe("relativeDate", () => {
  it("says Now inside a minute", () => {
    expect(relativeDate("2026-10-01T11:59:31Z", now)).toBe("Now");
    expect(relativeDate("2026-10-01T12:00:00Z", now)).toBe("Now");
  });

  it("speaks the given locale with Western digits for Arabic", () => {
    expect(relativeDate("2026-09-30", now, "ar")).toBe("أمس");
    expect(relativeDate("2026-09-28T12:00:00Z", now, "ar")).toBe("قبل 3 أيام");
    expect(relativeDate("2026-10-01T12:00:00Z", now, "ar")).toBe("الآن");
  });

  it("counts minutes, then hours", () => {
    expect(relativeDate("2026-10-01T11:45:00Z", now)).toBe("15 minutes ago");
    expect(relativeDate("2026-10-01T11:59:00Z", now)).toBe("1 minute ago");
    expect(relativeDate("2026-10-01T11:00:00Z", now)).toBe("1 hour ago");
    expect(relativeDate("2026-10-01T07:00:00Z", now)).toBe("5 hours ago");
  });

  it("counts calendar days, so an evening visit is still Yesterday the next morning", () => {
    expect(relativeDate("2026-09-30T22:00:00Z", now)).toBe("Yesterday");
    expect(relativeDate("2026-09-30", now)).toBe("Yesterday");
    expect(relativeDate("2026-09-28T12:00:00Z", now)).toBe("3 days ago");
  });

  it("counts whole months, then years", () => {
    expect(relativeDate("2026-06-01", now)).toBe("4 months ago");
    expect(relativeDate("2026-08-15", now)).toBe("1 month ago");
    expect(relativeDate("2025-03-01", now)).toBe("1 year ago");
    expect(relativeDate("2024-01-01", now)).toBe("2 years ago");
  });

  it("reads dates in the future as ahead, and unusable input comes back as it came", () => {
    expect(relativeDate("2026-10-01T12:30:00Z", now)).toBe("in 30 minutes");
    expect(relativeDate("2026-10-02", now)).toBe("Tomorrow");
    expect(relativeDate("not a date", now)).toBe("not a date");
  });
});

describe("formatDate", () => {
  it("writes ISO days and Dates in UTC", () => {
    expect(formatDate("2026-05-10")).toBe("May 10, 2026");
    expect(formatDate("2026-09-03")).toBe("Sep 3, 2026");
    expect(formatDate(new Date("2026-05-10T23:30:00Z"))).toBe("May 10, 2026");
    expect(formatDate(new Date("2026-05-10T00:30:00+02:00"))).toBe("May 9, 2026");
    expect(formatDate("2026-05-10T23:30:00Z")).toBe("May 10, 2026");
  });

  it("writes the month in full on request", () => {
    expect(formatDate("2026-09-03", { month: "long" })).toBe("September 3, 2026");
    expect(formatDate("2026-09-XX", { month: "long" })).toBe("September 2026");
  });

  it("writes the date in the given locale", () => {
    expect(formatDate("2026-09-03", { locale: "ar" })).toMatch(/^3 سبتمبر،? 2026$/);
    expect(formatDate("2026-09-XX", { locale: "ar", month: "long" })).toBe("سبتمبر 2026");
  });

  it("writes a month with no day as the month and year", () => {
    expect(formatDate("2026-05-XX")).toBe("May 2026");
    expect(formatDate("2026-05")).toBe("May 2026");
  });

  it("passes words and broken dates through as written", () => {
    expect(formatDate("Spring 2026")).toBe("Spring 2026");
    expect(formatDate("May 10, 2026")).toBe("May 10, 2026");
    expect(formatDate("2026-13-01")).toBe("2026-13-01");
    expect(formatDate(new Date(Number.NaN))).toBe("");
  });

  it("is the same function from app/format", () => {
    expect(formatDateFromApp).toBe(formatDate);
  });
});

describe("isoDate", () => {
  it("gives the datetime for <time>", () => {
    expect(isoDate("2026-05-10")).toBe("2026-05-10");
    expect(isoDate("2026-5-1")).toBe("2026-05-01");
    expect(isoDate("2026-05-XX")).toBe("2026-05");
    expect(isoDate(new Date("2026-05-10T23:30:00Z"))).toBe("2026-05-10");
    expect(isoDate("Spring 2026")).toBe("Spring 2026");
  });
});

describe("dateLabel on formatDate", () => {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const before = (iso: string) => {
    const [y, m, d] = iso.split("-");
    const month = MONTHS[Number(m) - 1] ?? m;
    return /^\d+$/.test(d ?? "") ? `${month} ${Number(d)}, ${y}` : `${month} ${y}`;
  };

  it("writes every changelog date as it did", () => {
    for (const iso of ["2026-11-03", "2026-01-31", "2025-12-01", "2026-10-XX", "2026-02-XXX", "2026-07", "2026-5-1"]) {
      expect(dateLabel(iso)).toBe(before(iso));
    }
  });
});
