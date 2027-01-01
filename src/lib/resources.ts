export interface ResourceLink {
  /** Short text for the left column: a year, a topic, a format. */
  aside: string;
  title: string;
  /** A site path such as "/projects/owlshield", or a full https:// URL. */
  href: string;
  blurb?: string;
}

export interface ResourceGroup {
  /** The section heading, e.g. "Guides". */
  label: string;
  links: readonly ResourceLink[];
}

/** Returns the groups unchanged. Throws, and so fails the build, on a list that would misrender. */
export function checkGroups(groups: readonly ResourceGroup[]): readonly ResourceGroup[] {
  const labels = new Set(["cheatsheets"]);
  for (const { label, links } of groups) {
    const key = label.toLowerCase();
    if (!key || labels.has(key)) throw new Error(`Invalid or duplicate resource group: ${label}`);
    labels.add(key);
    if (!links.length) throw new Error(`No resources listed for ${label}`);
    for (const { href } of links) {
      if (!/^(?:https:\/\/|\/(?!\/))/.test(href)) throw new Error(`Invalid resource link: ${href}`);
    }
  }
  return groups;
}
