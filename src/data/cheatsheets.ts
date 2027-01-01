import { type Course, listSheets } from "../lib/cheatsheets";

// Each sheet listed here publishes exactly cheatsheet-pdfs/<slug>.pdf. See README before adding one.
export const courses: readonly Course[] = [
  {
    code: "CS2106",
    title: "Operating Systems",
    assessments: [
      {
        name: "Midterm",
        sheets: [
          {
            slug: "cs2106-midterm",
            title: "AY26/27 S1 midterm cheatsheet",
            credit: "Zhao Wu and Tien Cheng",
          },
        ],
      },
      {
        name: "Finals",
        sheets: [
          {
            slug: "cs2106-finals",
            title: "AY26/27 S1 finals cheatsheet",
            credit: "Tien Cheng",
          },
        ],
      },
    ],
  },
  {
    code: "IS2218",
    title: "Digital Platforms for Business",
    assessments: [
      {
        name: "Finals",
        sheets: [{ slug: "is2218-finals", title: "Finals cheatsheet", credit: "Tien Cheng" }],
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
          {
            slug: "cs2100-finals-templates",
            title: "Blank MIPS and K-map templates",
            credit: "Zhao Wu",
          },
        ],
      },
    ],
  },
];

export const cheatsheets = listSheets(courses);
