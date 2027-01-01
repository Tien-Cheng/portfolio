import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { hasResources, resourceGroups } from "../../src/data/resources";
import { listFiles } from "../../src/lib/resources";

const navLabels = ["Index", ...(hasResources ? ["Resources"] : []), "CV"];

for (const width of [320, 375, 1280]) {
  test(`the navigation fits at ${width}px and links Resources only when published`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/cv", ...(hasResources ? ["/resources"] : [])]) {
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Main" });
      const links = nav.locator("div a");
      await expect(links).toHaveText(navLabels);
      // Beside the name from 375px; narrower phones wrap the links below it.
      const tops = await (width < 375 ? links : nav.locator("a")).evaluateAll((all) =>
        all.map((a) => a.getBoundingClientRect().top),
      );
      expect(new Set(tops).size, "links share one line").toBe(1);
      const boxes = await nav.locator("a, button").evaluateAll((all) =>
        all.map((el) => {
          const { left, right, top, bottom } = el.getBoundingClientRect();
          return { left, right, top, bottom };
        }),
      );
      for (const [i, a] of boxes.entries()) {
        expect(a.left, path).toBeGreaterThanOrEqual(0);
        expect(a.right, path).toBeLessThanOrEqual(width);
        for (const b of boxes.slice(i + 1)) {
          const apart =
            a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
          expect(apart, `${path}: navigation items overlap`).toBe(true);
        }
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    expect((await request.get("/resources")).status()).toBe(hasResources ? 200 : 404);
  });
}

for (const { label, links = [], files = [] } of resourceGroups) {
  test(`${label} lists its links and files, and site paths resolve`, async ({ page, request }) => {
    await page.goto("/resources");
    const region = page.getByRole("region", { name: label, exact: true });
    await expect(region.getByRole("link")).toHaveCount(links.length + files.length);
    for (const { title, href } of links) {
      await expect(region.getByRole("link", { name: title, exact: true })).toHaveAttribute(
        "href",
        href,
      );
      if (href.startsWith("/")) expect((await request.get(href)).status(), href).toBe(200);
    }
    for (const { slug, title } of files) {
      const href = `/resources/${slug}.pdf`;
      const link = region.getByRole("link", { name: `${title} (PDF)`, exact: true });
      await expect(link).toHaveAttribute("href", href);
      const response = await request.get(href);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
      expect((await response.body()).equals(readFileSync(`resource-pdfs/${slug}.pdf`))).toBe(true);
    }
  });
}

test("lists every resource file in page order", () => {
  expect(listFiles(resourceGroups).map(({ slug }) => slug)).toEqual([
    "cs2100-mips-pipeline-guide",
    "cs2100-templates",
  ]);
});

test("the old cheatsheets address exists only alongside Resources", async ({ request }) => {
  const response = await request.get("/cheatsheets", { maxRedirects: 0 });
  expect(response.status()).toBe(hasResources ? 301 : 404);
  expect(readFileSync("dist/_redirects", "utf8").includes("/cheatsheets")).toBe(hasResources);
});
