import { type Course, listSheets } from "../lib/cheatsheets";

// Each sheet listed here publishes exactly cheatsheet-pdfs/<slug>.pdf. See README before adding one.
export const courses: readonly Course[] = [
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
];

export const cheatsheets = listSheets(courses);
