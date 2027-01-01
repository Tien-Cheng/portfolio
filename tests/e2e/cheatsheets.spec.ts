import { globSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { cheatsheets, courses } from "../../src/data/cheatsheets";
import { courseAnchor } from "../../src/lib/cheatsheets";

test("only listed cheatsheets are published and linked from Education", async ({
  page,
  request,
}) => {
  const files = cheatsheets.map(({ slug }) => `cheatsheets/${slug}.pdf`);
  expect(globSync("**/*.pdf", { cwd: "dist" }).sort()).toEqual(
    ["Tien_Cheng_Oh_CV.pdf", ...files].sort(),
  );
  await page.goto("/");
  const link = page
    .getByRole("region", { name: "Education" })
    .locator('a[href="/resources#cheatsheets"]');
  await expect(link).toHaveCount(files.length ? 1 : 0);
  if (!files.length) return;

  await link.click();
  await expect(page).toHaveURL("/resources#cheatsheets");
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText("Cheatsheets");
  await expect(page.locator('main a[type="application/pdf"]')).toHaveCount(files.length);
  for (const file of files) {
    await expect(page.locator(`main a[href="/${file}"]`)).toBeVisible();
    const response = await request.get(`/${file}`);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect(
      (await response.body()).equals(
        readFileSync(file.replace("cheatsheets/", "cheatsheet-pdfs/")),
      ),
    ).toBe(true);
  }
});

for (const course of courses) {
  test(`${course.code} lists its sheets under each assessment`, async ({ page }) => {
    // The page's old address; the browser carries the fragment through the redirect.
    await page.goto(`/cheatsheets#${courseAnchor(course)}`);
    await expect(page).toHaveURL(`/resources#${courseAnchor(course)}`);
    const region = page.getByRole("region", {
      name: `${course.code} ${course.title}`,
      exact: true,
    });
    await expect(region).toBeInViewport();
    const lists = region.getByRole("list");
    await expect(lists).toHaveCount(course.assessments.length);
    for (const [i, { name, sheets }] of course.assessments.entries()) {
      await expect(region.getByText(name, { exact: true }).first()).toBeVisible();
      const links = lists.nth(i).getByRole("link");
      await expect(links).toHaveCount(sheets.length);
      for (const [j, { slug, title, credit }] of sheets.entries()) {
        await expect(links.nth(j)).toHaveAttribute("href", `/cheatsheets/${slug}.pdf`);
        await expect(links.nth(j)).toHaveAccessibleName(
          `${title} (PDF) for ${course.code} ${name}`,
        );
        if (credit) {
          await expect(lists.nth(i).getByRole("listitem").nth(j)).toContainText(`By ${credit}`);
        }
      }
    }
  });
}
