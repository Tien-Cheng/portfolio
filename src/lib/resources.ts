export interface ResourceLink {
  /** Short text for the left column: a year, a topic, a format. */
  aside: string;
  title: string;
  /** A site path such as "/projects/owlshield", or a full https:// URL. */
  href: string;
  blurb?: string;
}

export interface ResourceFile {
  /** File name and public URL: resource-pdfs/<slug>.pdf is served at /resources/<slug>.pdf. */
  slug: string;
  title: string;
  blurb?: string;
}

export interface ResourceGroup {
  /** The section heading, e.g. "Guides". */
  label: string;
  links?: readonly ResourceLink[];
  files?: readonly ResourceFile[];
}

/** Returns the groups unchanged. Throws, and so fails the build, on a list that would misrender. */
export function checkGroups(groups: readonly ResourceGroup[]): readonly ResourceGroup[] {
  const labels = new Set(["cheatsheets"]);
  const slugs = new Set<string>();
  for (const group of groups) {
    const { label, links = [], files = [] } = group;
    const key = label.toLowerCase();
    if (!key || labels.has(key)) throw new Error(`Invalid or duplicate resource group: ${label}`);
    labels.add(key);
    if (!links.length && !files.length) throw new Error(`No resources listed for ${label}`);
    for (const { href } of links) {
      if (!/^(?:https:\/\/|\/(?!\/))/.test(href)) throw new Error(`Invalid resource link: ${href}`);
    }
    for (const { slug } of files) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
        throw new Error(`Invalid or duplicate resource slug: ${slug}`);
      }
      slugs.add(slug);
    }
  }
  return groups;
}

/** Every listed file in page order. */
export function listFiles(groups: readonly ResourceGroup[]): ResourceFile[] {
  return groups.flatMap(({ files = [] }) => files);
}
