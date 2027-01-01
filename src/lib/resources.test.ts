import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import CourseSection from "../components/CourseSection.astro";
import ResourceRow from "../components/ResourceRow.astro";
import {
  type Course,
  catalogHasResources,
  checkCatalog,
  courseAnchor,
  listCheatsheets,
  listResourceFiles,
  type ResourceCatalog,
  type ResourceRow as ResourceRowData,
} from "./resources";

const course = (code: string, ...slugs: string[]): Course => ({
  code,
  title: "Example",
  assessments: [{ name: "Finals", sheets: slugs.map((slug) => ({ slug, title: slug })) }],
});

const row = (label: string, slug = "example-guide"): ResourceRowData => ({
  label,
  files: [{ slug, title: "Example guide" }],
});

const courseResources = (code: string, ...resources: ResourceRowData[]): Course => ({
  code,
  title: "Example",
  assessments: [],
  resources,
});

const catalog = (overrides: Partial<ResourceCatalog> = {}): ResourceCatalog => ({
  courses: [],
  ...overrides,
});

const links = (html: string) =>
  [
    ...html
      .replace(/<span[^>]*aria-hidden="true"[^>]*>.*?<\/span>/gs, "")
      .matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/gs),
  ].map(([, href, body]) => [
    href,
    body
      ?.replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim(),
  ]);

describe("checkCatalog", () => {
  it("accepts an empty catalog, site paths and https links", () => {
    const empty = catalog();
    expect(checkCatalog(empty)).toBe(empty);
    const withLinks = catalog({
      general: [
        { label: "2026", links: [{ title: "Example", href: "/cv" }] },
        { label: "Tools", links: [{ title: "Example", href: "https://example.com" }] },
      ],
    });
    expect(checkCatalog(withLinks)).toBe(withLinks);
  });

  it("accepts courses with assessments and/or other resources", () => {
    const mixed = catalog({
      courses: [
        { ...course("EX2000", "a"), resources: [row("Guide", "guide")] },
        {
          code: "EX1000",
          title: "Resources only",
          assessments: [],
          resources: [row("Templates", "templates")],
        },
      ],
    });
    expect(checkCatalog(mixed)).toBe(mixed);
  });

  it("lists cheatsheets and resource files in page order", () => {
    const mixed = catalog({
      courses: [
        { ...course("EX2000", "b", "a"), resources: [row("Guide", "guide")] },
        course("EX1000", "c-1"),
      ],
      general: [row("General guide", "general-guide")],
    });
    expect(listCheatsheets(mixed).map(({ slug }) => slug)).toEqual(["b", "a", "c-1"]);
    expect(listResourceFiles(mixed).map(({ slug }) => slug)).toEqual(["guide", "general-guide"]);
  });

  it.each(["", "../secret", "Upper", "a--b", "a.pdf"])("rejects the cheatsheet slug %j", (slug) => {
    expect(() => checkCatalog(catalog({ courses: [course("EX1000", slug)] }))).toThrow(/slug/);
  });

  it("rejects a cheatsheet slug reused by another course", () => {
    expect(() =>
      checkCatalog(catalog({ courses: [course("EX1000", "a"), course("EX2000", "a")] })),
    ).toThrow(/slug: a/);
  });

  it("rejects courses that share an anchor", () => {
    expect(() =>
      checkCatalog(catalog({ courses: [course("EX1000", "a"), course("ex1000", "b")] })),
    ).toThrow(/course/);
  });

  it("rejects a course or assessment with nothing to show", () => {
    expect(() =>
      checkCatalog(catalog({ courses: [{ ...course("EX1000"), assessments: [] }] })),
    ).toThrow(/EX1000/);
    expect(() => checkCatalog(catalog({ courses: [course("EX1000")] }))).toThrow(/EX1000 Finals/);
  });

  it("rejects duplicate labels within a course or General", () => {
    expect(() =>
      checkCatalog(
        catalog({ courses: [{ ...course("EX1000", "a"), resources: [row("Finals", "b")] }] }),
      ),
    ).toThrow(/EX1000: Finals/);
    expect(() =>
      checkCatalog(catalog({ general: [row("Guide", "a"), row("guide", "b")] })),
    ).toThrow(/General: guide/);
  });
});

it.each(["", "cv", "//example.com", "http://example.com", "javascript:alert(1)"])(
  "rejects the link %j",
  (href) => {
    expect(() =>
      checkCatalog(catalog({ general: [{ label: "Links", links: [{ title: "Example", href }] }] })),
    ).toThrow(/link/);
  },
);

it.each(["", "../secret", "Upper", "a--b", "a.pdf"])(
  "rejects the resource file slug %j",
  (slug) => {
    expect(() =>
      checkCatalog(catalog({ courses: [courseResources("EX1000", row("Guide", slug))] })),
    ).toThrow(/slug/);
  },
);

it("rejects a resource file slug reused by another course or General", () => {
  expect(() =>
    checkCatalog(
      catalog({
        courses: [
          courseResources("EX1000", row("Guide", "a")),
          courseResources("EX2000", row("Guide", "a")),
        ],
      }),
    ),
  ).toThrow(/slug: a/);
  expect(() =>
    checkCatalog(catalog({ general: [row("Guide", "a"), row("Templates", "a")] })),
  ).toThrow(/slug: a/);
});

it("rejects empty and unnamed resource rows", () => {
  expect(() => checkCatalog(catalog({ general: [{ label: "Guides", files: [] }] }))).toThrow(
    /Guides/,
  );
  expect(() =>
    checkCatalog(catalog({ general: [{ label: "", files: [{ slug: "a", title: "A" }] }] })),
  ).toThrow(/label/);
});

it("reports whether anything is published", () => {
  expect(catalogHasResources(catalog())).toBe(false);
  expect(catalogHasResources(catalog({ general: [row("Guide", "a")] }))).toBe(true);
  expect(catalogHasResources(catalog({ courses: [course("EX1000", "a")] }))).toBe(true);
  expect(
    catalogHasResources(
      catalog({
        courses: [
          {
            code: "EX1000",
            title: "Resources only",
            assessments: [],
            resources: [row("Guide", "a")],
          },
        ],
      }),
    ),
  ).toBe(true);
});

it("turns a course code into a URL fragment", () => {
  expect(courseAnchor({ code: "EX1000/EX1000E" })).toBe("ex1000-ex1000e");
});

it("renders one labelled link per PDF, grouped by assessment and other resources", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(CourseSection, {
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
        resources: [
          {
            label: "Guide",
            files: [
              { slug: "ex1000-guide", title: "Pipeline overview", blurb: "Hazards and timing." },
            ],
          },
        ],
      } satisfies Course,
    },
  });
  expect(links(html)).toEqual([
    ["/cheatsheets/ex1000-midterm.pdf", "Summary (PDF) for EX1000 Midterm"],
    ["/cheatsheets/ex1000-finals-1.pdf", "Part 1 (PDF) for EX1000 Finals"],
    ["/cheatsheets/ex1000-finals-2.pdf", "Part 2 (PDF) for EX1000 Finals"],
    ["/resources/ex1000-guide.pdf", "Pipeline overview (PDF) for EX1000 Guide"],
  ]);
  expect(html.match(/<ul/g)).toHaveLength(3);
  expect(html).toContain('id="ex1000"');
  expect(html).toContain("Guide");
  expect(html).toContain("Hazards and timing.");
});

it("renders General rows without a course context", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(ResourceRow, {
    props: {
      row: {
        label: "2026",
        files: [{ slug: "general-guide", title: "General guide" }],
        links: [{ title: "Example", href: "https://example.com", blurb: "A link." }],
      } satisfies ResourceRowData,
    },
  });
  expect(links(html)).toEqual([
    ["/resources/general-guide.pdf", "General guide (PDF)"],
    ["https://example.com", "Example"],
  ]);
  expect(html).toContain("2026");
  expect(html).toContain("A link.");
});
