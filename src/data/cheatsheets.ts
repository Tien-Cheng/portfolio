import { type Course, listSheets } from "../lib/cheatsheets";

// Each sheet listed here publishes exactly cheatsheet-pdfs/<slug>.pdf. See README before adding one.
export const courses: readonly Course[] = [
  {
    code: "CS1231S",
    title: "Discrete Structures",
    assessments: [
      {
        name: "Finals",
        sheets: [
          {
            slug: "cs1231s-finals",
            title: "Finals cheatsheet",
            credit: "Tien Cheng Oh",
          },
        ],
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
            slug: "cs2100-finals-main",
            title: "Finals cheatsheet",
            credit: "Tien Cheng & Zhao Wu",
          },
          {
            slug: "cs2100-finals-appendix",
            title: "Finals appendix: MIPS diagrams, references and exam strategy",
            credit: "Tien Cheng & Zhao Wu",
          },
          {
            slug: "cs2100-finals-templates",
            title: "Blank MIPS and K-map templates",
            credit: "Zhao Wu",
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
    code: "MA1521",
    title: "Calculus",
    assessments: [
      {
        name: "Finals",
        sheets: [
          {
            slug: "ma1521-finals",
            title: "Finals cheatsheet",
            credit: "Oh Tien Cheng",
          },
        ],
      },
    ],
  },
];

export const cheatsheets = listSheets(courses);
