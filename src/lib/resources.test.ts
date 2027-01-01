import { expect, it } from "vitest";
import { checkGroups, type ResourceGroup } from "./resources";

const group = (label: string, href = "/cv"): ResourceGroup => ({
  label,
  links: [{ aside: "2026", title: "Example", href }],
});

it("accepts no groups, site paths and https links", () => {
  expect(checkGroups([])).toEqual([]);
  const groups = [group("Guides"), group("Tools", "https://example.com")];
  expect(checkGroups(groups)).toBe(groups);
});

it.each(["", "cv", "//example.com", "http://example.com", "javascript:alert(1)"])(
  "rejects the link %j",
  (href) => {
    expect(() => checkGroups([group("Guides", href)])).toThrow(/link/);
  },
);

it("rejects empty, unnamed and repeated groups", () => {
  expect(() => checkGroups([{ label: "Guides", links: [] }])).toThrow(/Guides/);
  expect(() => checkGroups([group("")])).toThrow(/group/);
  expect(() => checkGroups([group("Guides"), group("guides")])).toThrow(/group/);
  expect(() => checkGroups([group("Cheatsheets")])).toThrow(/group/);
});
