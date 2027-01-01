import { checkGroups } from "../lib/resources";
import { cheatsheets } from "./cheatsheets";

// Resources other than cheatsheets, one section per group. See README before adding one.
export const resourceGroups = checkGroups([
  {
    label: "Guides",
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
]);

/** False hides the Resources page and its navigation link. */
export const hasResources = cheatsheets.length > 0 || resourceGroups.length > 0;
