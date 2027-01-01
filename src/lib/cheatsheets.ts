export interface Cheatsheet {
  /** File name and public URL: cheatsheet-pdfs/<slug>.pdf is served at /cheatsheets/<slug>.pdf. */
  slug: string;
  title: string;
  /** Who made it, as credited on the sheet. */
  credit?: string;
}

export interface Assessment {
  /** "Midterm", "Finals", "Practical exam", and so on. */
  name: string;
  sheets: readonly Cheatsheet[];
}

export interface Course {
  code: string;
  title: string;
  /** Only the assessments that have a sheet. */
  assessments: readonly Assessment[];
}

/** The fragment for a course on the cheatsheets page, e.g. "cs1234" for /cheatsheets#cs1234. */
export function courseAnchor({ code }: Pick<Course, "code">): string {
  return code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Every listed sheet in page order. Throws, and so fails the build, on a list that would misrender. */
export function listSheets(courses: readonly Course[]): Cheatsheet[] {
  const anchors = new Set<string>();
  const slugs = new Set<string>();

  for (const course of courses) {
    const anchor = courseAnchor(course);
    if (!anchor || anchors.has(anchor)) {
      throw new Error(`Invalid or duplicate cheatsheet course: ${course.code}`);
    }
    anchors.add(anchor);
    if (!course.assessments.length) throw new Error(`No cheatsheets listed for ${course.code}`);

    for (const { name, sheets } of course.assessments) {
      if (!sheets.length) throw new Error(`No cheatsheets listed for ${course.code} ${name}`);
      for (const { slug } of sheets) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
          throw new Error(`Invalid or duplicate cheatsheet slug: ${slug}`);
        }
        slugs.add(slug);
      }
    }
  }
  return courses.flatMap((c) => c.assessments.flatMap((a) => a.sheets));
}
