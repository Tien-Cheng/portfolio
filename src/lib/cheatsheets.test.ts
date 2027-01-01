import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import CourseSheets from "../components/CourseSheets.astro";
import { type Course, courseAnchor, listSheets } from "./cheatsheets";

const course = (code: string, ...slugs: string[]): Course => ({
  code,
  title: "Example",
  assessments: [{ name: "Finals", sheets: slugs.map((slug) => ({ slug, title: slug })) }],
});

describe("listSheets", () => {
  it("accepts an empty list", () => {
    expect(listSheets([])).toEqual([]);
  });

  it("flattens courses in page order", () => {
    const sheets = listSheets([course("EX2000", "b", "a"), course("EX1000", "c-1")]);
    expect(sheets.map((s) => s.slug)).toEqual(["b", "a", "c-1"]);
  });

  it.each(["", "../secret", "Upper", "a--b", "a.pdf"])("rejects the slug %j", (slug) => {
    expect(() => listSheets([course("EX1000", slug)])).toThrow(/slug/);
  });

  it("rejects a slug reused by another course", () => {
    expect(() => listSheets([course("EX1000", "a"), course("EX2000", "a")])).toThrow(/slug: a/);
  });

  it("rejects courses that share an anchor", () => {
    expect(() => listSheets([course("EX1000", "a"), course("ex1000", "b")])).toThrow(/course/);
  });

  it("rejects a course or assessment with nothing to show", () => {
    expect(() => listSheets([{ ...course("EX1000"), assessments: [] }])).toThrow(/EX1000/);
    expect(() => listSheets([course("EX1000")])).toThrow(/EX1000 Finals/);
  });
});

it("turns a course code into a URL fragment", () => {
  expect(courseAnchor({ code: "EX1000/EX1000E" })).toBe("ex1000-ex1000e");
});

it("renders one labelled link per PDF, grouped by assessment", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CourseSheets, {
    props: {
      course: {
        code: "EX1000",
        title: "Example",
        assessments: [
          { name: "Midterm", sheets: [{ slug: "ex1000-midterm", title: "Summary" }] },
          {
            name: "Finals",
            sheets: [
              { slug: "ex1000-finals-1", title: "Part 1" },
              { slug: "ex1000-finals-2", title: "Part 2" },
            ],
          },
        ],
      } satisfies Course,
    },
  });
  const links = [...html.matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/gs)].map(([, href, body]) => [
    href,
    body
      ?.replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  ]);
  expect(links).toEqual([
    ["/cheatsheets/ex1000-midterm.pdf", "Summary (PDF) for EX1000 Midterm"],
    ["/cheatsheets/ex1000-finals-1.pdf", "Part 1 (PDF) for EX1000 Finals"],
    ["/cheatsheets/ex1000-finals-2.pdf", "Part 2 (PDF) for EX1000 Finals"],
  ]);
  expect(html.match(/<ul/g)).toHaveLength(2);
});
