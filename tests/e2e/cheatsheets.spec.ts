import { globSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { cheatsheets, courses, resourceFiles } from "../../src/data/resources";
import { courseAnchor } from "../../src/lib/resources";

const sourceDir = (file: string) =>
  file.startsWith("cheatsheets/") ? "cheatsheet-pdfs" : "resource-pdfs";

test("only listed cheatsheets and resource files are published and linked from Education", async ({
  page,
  request,
}) => {
  const files = [
    ...cheatsheets.map(({ slug }) => `cheatsheets/${slug}.pdf`),
    ...resourceFiles.map(({ slug }) => `resources/${slug}.pdf`),
  ];
  expect(globSync("**/*.pdf", { cwd: "dist" }).sort()).toEqual(
    ["Tien_Cheng_Oh_CV.pdf", ...files].sort(),
  );
  await page.goto("/");
  const link = page
    .getByRole("region", { name: "Education" })
    .locator('a[href="/resources#cheatsheets"]');
  await expect(link).toHaveCount(courses.length ? 1 : 0);
  if (!files.length) return;

  if (courses.length) {
    await link.click();
    await expect(page).toHaveURL("/resources#cheatsheets");
  } else {
    await page.goto("/resources");
  }
  await expect(page.getByRole("heading", { level: 2, name: "Courses" })).toBeVisible();
  await expect(page.locator('main a[type="application/pdf"]')).toHaveCount(files.length);
  for (const file of files) {
    await expect(page.locator(`main a[href="/${file}"]`)).toBeVisible();
    const response = await request.get(`/${file}`);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    const name = file.split("/").pop() ?? file;
    expect((await response.body()).equals(readFileSync(`${sourceDir(file)}/${name}`))).toBe(true);
  }
});

test("published PDF slugs stay stable", () => {
  expect(cheatsheets.map(({ slug }) => slug)).toEqual([
    "cs1231s-finals",
    "cs2100-finals-main",
    "cs2100-finals-appendix",
    "cs2100-finals-templates",
    "cs2106-midterm",
    "cs2106-finals",
    "is2218-midterm",
    "is2218-finals",
    "ma1521-finals",
  ]);
  expect(resourceFiles.map(({ slug }) => slug)).toEqual([
    "cs2100-mips-pipeline-guide",
    "cs2100-templates",
  ]);
});

for (const course of courses) {
  test(`${course.code} lists its cheatsheets and other resources together`, async ({ page }) => {
    // The page's old address; the browser carries the fragment through the redirect.
    await page.goto(`/cheatsheets#${courseAnchor(course)}`);
    await expect(page).toHaveURL(`/resources#${courseAnchor(course)}`);
    const region = page.getByRole("region", {
      name: `${course.code} ${course.title}`,
      exact: true,
    });
    await expect(region).toBeInViewport();
    const resources = course.resources ?? [];
    const lists = region.getByRole("list");
    await expect(lists).toHaveCount(course.assessments.length + resources.length);
    for (const [i, { name, sheets }] of course.assessments.entries()) {
      await expect(region.getByText(name, { exact: true }).first()).toBeVisible();
      const links = lists.nth(i).getByRole("link");
      await expect(links).toHaveCount(sheets.length);
      for (const [j, { slug, title }] of sheets.entries()) {
        await expect(links.nth(j)).toHaveAttribute("href", `/cheatsheets/${slug}.pdf`);
        await expect(links.nth(j)).toHaveAccessibleName(
          `${title} (PDF) for ${course.code} ${name}`,
        );
      }
    }
    for (const [i, { label, files = [], links = [] }] of resources.entries()) {
      await expect(region.getByText(label, { exact: true }).first()).toBeVisible();
      const rowLinks = lists.nth(course.assessments.length + i).getByRole("link");
      await expect(rowLinks).toHaveCount(files.length + links.length);
      for (const [j, { slug, title }] of files.entries()) {
        await expect(rowLinks.nth(j)).toHaveAttribute("href", `/resources/${slug}.pdf`);
        await expect(rowLinks.nth(j)).toHaveAccessibleName(
          `${title} (PDF) for ${course.code} ${label}`,
        );
      }
      for (const [j, { title, href }] of links.entries()) {
        await expect(rowLinks.nth(files.length + j)).toHaveAttribute("href", href);
        await expect(rowLinks.nth(files.length + j)).toHaveAccessibleName(
          `${title} for ${course.code} ${label}`,
        );
      }
    }
  });
}

test("CS2100 shows its finals cheatsheets, guide and templates together", async ({ page }) => {
  await page.goto("/resources#cs2100");
  const region = page.getByRole("region", {
    name: "CS2100 Computer Organisation",
    exact: true,
  });
  for (const href of [
    "/cheatsheets/cs2100-finals-main.pdf",
    "/cheatsheets/cs2100-finals-appendix.pdf",
    "/cheatsheets/cs2100-finals-templates.pdf",
    "/resources/cs2100-mips-pipeline-guide.pdf",
    "/resources/cs2100-templates.pdf",
  ]) {
    await expect(region.locator(`a[href="${href}"]`)).toBeVisible();
  }
  await expect(region.getByText("Guide", { exact: true })).toBeVisible();
  await expect(region.getByText("Templates", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Guides" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 2, name: "Templates" })).toHaveCount(0);
});
