import {
  catalogHasResources,
  checkCatalog,
  listCheatsheets,
  listResourceFiles,
} from "../lib/resources";

// One catalog for the whole Resources page. Each cheatsheet listed here publishes exactly
// cheatsheet-pdfs/<slug>.pdf; each resource file publishes exactly resource-pdfs/<slug>.pdf.
// See README before adding one.
export const catalog = checkCatalog({
  courses: [
    {
      code: "CS1231S",
      title: "Discrete Structures",
      assessments: [
        {
          name: "Finals",
          sheets: [{ slug: "cs1231s-finals", title: "Finals cheatsheet" }],
        },
      ],
    },
    {
      code: "CS2100",
      title: "Computer Organisation",
      assessments: [
        {
          name: "Finals",
          sheets: [
            { slug: "cs2100-finals-main", title: "Finals cheatsheet (main)" },
            { slug: "cs2100-finals-appendix", title: "Finals appendix" },
            { slug: "cs2100-finals-templates", title: "Blank MIPS and K-map templates" },
          ],
        },
      ],
      resources: [
        {
          label: "Guide",
          files: [
            {
              slug: "cs2100-mips-pipeline-guide",
              title: "5-Stage MIPS pipeline overview",
              blurb:
                "Pipeline diagrams, hazards, control signals, pipeline registers and cycle timing calculations.",
            },
          ],
        },
        {
          label: "Templates",
          files: [
            {
              slug: "cs2100-templates",
              title: "CS2100 blank templates",
              blurb:
                "Logic gates, truth tables, Boolean identities, flip-flops, K-maps, state tables, MIPS formats and pipeline timing grids.",
            },
          ],
        },
      ],
    },
    {
      code: "CS2106",
      title: "Operating Systems",
      assessments: [
        {
          name: "Midterm",
          sheets: [{ slug: "cs2106-midterm", title: "Midterm cheatsheet" }],
        },
        {
          name: "Finals",
          sheets: [{ slug: "cs2106-finals", title: "Finals cheatsheet" }],
        },
      ],
    },
    {
      code: "IS2218",
      title: "Digital Platforms for Business",
      assessments: [
        {
          name: "Midterm",
          sheets: [{ slug: "is2218-midterm", title: "Midterm cheatsheet" }],
        },
        {
          name: "Finals",
          sheets: [{ slug: "is2218-finals", title: "Finals cheatsheet" }],
        },
      ],
    },
    {
      code: "MA1521",
      title: "Calculus",
      assessments: [
        {
          name: "Finals",
          sheets: [{ slug: "ma1521-finals", title: "Finals cheatsheet" }],
        },
      ],
    },
  ],
  // Future resources that are not tied to a course go here, shown under General.
  general: [],
});

export const { courses } = catalog;
export const generalResources = catalog.general ?? [];
export const cheatsheets = listCheatsheets(catalog);
export const resourceFiles = listResourceFiles(catalog);

/** False hides the Resources page and its navigation link. */
export const hasResources = catalogHasResources(catalog);
