import { expect, it } from "vitest";
import { checkGroups, listFiles, type ResourceGroup } from "./resources";

const group = (label: string, href = "/cv"): ResourceGroup => ({
  label,
  links: [{ aside: "2026", title: "Example", href }],
});

const fileGroup = (label: string, slug = "example-guide"): ResourceGroup => ({
  label,
  files: [{ slug, title: "Example guide" }],
});

it("accepts no groups, site paths and https links", () => {
  expect(checkGroups([])).toEqual([]);
  const groups = [group("Guides"), group("Tools", "https://example.com")];
  expect(checkGroups(groups)).toBe(groups);
});

it("accepts file-only groups and lists their files in page order", () => {
  const groups = [fileGroup("Guides", "a"), group("Templates"), fileGroup("More", "b")];
  expect(checkGroups(groups)).toBe(groups);
  expect(listFiles(groups).map(({ slug }) => slug)).toEqual(["a", "b"]);
});

it.each(["", "cv", "//example.com", "http://example.com", "javascript:alert(1)"])(
  "rejects the link %j",
  (href) => {
    expect(() => checkGroups([group("Guides", href)])).toThrow(/link/);
  },
);

it.each(["", "../secret", "Upper", "a--b", "a.pdf"])("rejects the file slug %j", (slug) => {
  expect(() => checkGroups([fileGroup("Guides", slug)])).toThrow(/slug/);
});

it("rejects a file slug reused by another group", () => {
  expect(() => checkGroups([fileGroup("Guides", "a"), fileGroup("Templates", "a")])).toThrow(
    /slug: a/,
  );
});

it("rejects empty, unnamed and repeated groups", () => {
  expect(() => checkGroups([{ label: "Guides", links: [] }])).toThrow(/Guides/);
  expect(() => checkGroups([{ label: "Guides", files: [] }])).toThrow(/Guides/);
  expect(() => checkGroups([group("")])).toThrow(/group/);
  expect(() => checkGroups([group("Guides"), group("guides")])).toThrow(/group/);
  expect(() => checkGroups([group("Cheatsheets")])).toThrow(/group/);
});
