import { checkGroups } from "../lib/resources";
import { cheatsheets } from "./cheatsheets";

// Resources other than cheatsheets, one section per group. See README before adding one.
export const resourceGroups = checkGroups([]);

/** False hides the Resources page and its navigation link. */
export const hasResources = cheatsheets.length > 0 || resourceGroups.length > 0;
