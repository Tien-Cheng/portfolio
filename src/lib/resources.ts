export interface Cheatsheet {
  /** File name and public URL: cheatsheet-pdfs/<slug>.pdf is served at /cheatsheets/<slug>.pdf. */
  slug: string;
  title: string;
}

export interface Assessment {
  /** "Midterm", "Finals", "Practical exam", and so on. */
  name: string;
  sheets: readonly Cheatsheet[];
}

export interface ResourceFile {
  /** File name and public URL: resource-pdfs/<slug>.pdf is served at /resources/<slug>.pdf. */
  slug: string;
  title: string;
  blurb?: string;
}

export interface ResourceLink {
  title: string;
  /** A site path such as "/projects/owlshield", or a full https:// URL. */
  href: string;
  blurb?: string;
}

/** One labelled row of non-cheatsheet resources: PDF files and/or links share a left-column label. */
export interface ResourceRow {
  /** Left-column label: "Guide", "Templates", "2026", and so on. */
  label: string;
  files?: readonly ResourceFile[];
  links?: readonly ResourceLink[];
}

export interface Course {
  code: string;
  title: string;
  /** Only the assessments that have a cheatsheet. */
  assessments: readonly Assessment[];
  /** Other course material (guides, templates, links), one labelled row each. */
  resources?: readonly ResourceRow[];
}

export interface ResourceCatalog {
  /** Course groups, in page order. */
  courses: readonly Course[];
  /** Resources not tied to a course, shown together in the General section. */
  general?: readonly ResourceRow[];
}

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const hrefPattern = /^(?:https:\/\/|\/(?!\/))/;

/** The fragment for a course on the Resources page, e.g. "cs1234" for /resources#cs1234. */
export function courseAnchor({ code }: Pick<Course, "code">): string {
  return code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Throws, and so fails the build, on a catalog that would misrender. Returns it unchanged. */
export function checkCatalog(catalog: ResourceCatalog): ResourceCatalog {
  const anchors = new Set<string>();
  const sheetSlugs = new Set<string>();
  const fileSlugs = new Set<string>();

  const checkRows = (rows: readonly ResourceRow[], owner: string, labels: Set<string>): void => {
    for (const { label, files = [], links = [] } of rows) {
      const key = label.trim().toLowerCase();
      if (!key) throw new Error(`Invalid resource row label for ${owner}: ${label}`);
      if (labels.has(key)) throw new Error(`Duplicate resource row label for ${owner}: ${label}`);
      labels.add(key);
      if (!files.length && !links.length) {
        throw new Error(`No resources listed for ${owner} ${label}`);
      }
      for (const { slug } of files) {
        if (!slugPattern.test(slug) || fileSlugs.has(slug)) {
          throw new Error(`Invalid or duplicate resource slug: ${slug}`);
        }
        fileSlugs.add(slug);
      }
      for (const { href } of links) {
        if (!hrefPattern.test(href)) throw new Error(`Invalid resource link: ${href}`);
      }
    }
  };

  for (const course of catalog.courses) {
    const anchor = courseAnchor(course);
    if (!anchor || anchors.has(anchor)) {
      throw new Error(`Invalid or duplicate course: ${course.code}`);
    }
    anchors.add(anchor);

    const labels = new Set<string>();
    for (const { name, sheets } of course.assessments) {
      const key = name.trim().toLowerCase();
      if (!key) throw new Error(`Invalid assessment name for ${course.code}: ${name}`);
      if (labels.has(key)) {
        throw new Error(`Duplicate assessment or resource label for ${course.code}: ${name}`);
      }
      labels.add(key);
      if (!sheets.length) throw new Error(`No cheatsheets listed for ${course.code} ${name}`);
      for (const { slug } of sheets) {
        if (!slugPattern.test(slug) || sheetSlugs.has(slug)) {
          throw new Error(`Invalid or duplicate cheatsheet slug: ${slug}`);
        }
        sheetSlugs.add(slug);
      }
    }

    const resources = course.resources ?? [];
    checkRows(resources, `course ${course.code}`, labels);
    if (!course.assessments.length && !resources.length) {
      throw new Error(`No resources listed for course ${course.code}`);
    }
  }

  checkRows(catalog.general ?? [], "General", new Set<string>());
  return catalog;
}

/** Every listed cheatsheet in page order. */
export function listCheatsheets(catalog: ResourceCatalog): Cheatsheet[] {
  return catalog.courses.flatMap((course) =>
    course.assessments.flatMap((assessment) => assessment.sheets),
  );
}

/** Every listed non-cheatsheet PDF in page order: course resources first, then General. */
export function listResourceFiles(catalog: ResourceCatalog): ResourceFile[] {
  const rows = [
    ...catalog.courses.flatMap((course) => course.resources ?? []),
    ...(catalog.general ?? []),
  ];
  return rows.flatMap(({ files = [] }) => files);
}

/** False hides the Resources page, its nav link, the Education link and the /cheatsheets redirect. */
export function catalogHasResources(catalog: ResourceCatalog): boolean {
  const rowHasItems = ({ files = [], links = [] }: ResourceRow) => files.length + links.length > 0;
  return (
    catalog.courses.some(
      (course) =>
        course.assessments.some(({ sheets }) => sheets.length > 0) ||
        (course.resources ?? []).some(rowHasItems),
    ) || (catalog.general ?? []).some(rowHasItems)
  );
}
