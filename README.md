# tiencheng.dev

My personal site: a short introduction, a web CV, and a case study of OwlShield. It is a static site built with Astro and served by Cloudflare.

The words used across the code (Resume, CV page, Resume snapshot, Work summary, and so on) are defined in [CONTEXT.md](CONTEXT.md).

## Stack

- [Astro](https://astro.build) 7 with TypeScript, [Tailwind CSS](https://tailwindcss.com) 4, and Source Serif 4 served locally
- [Biome](https://biomejs.dev) for linting and formatting, `astro check` for types
- [Vitest](https://vitest.dev) for unit tests, [Playwright](https://playwright.dev) and [axe](https://github.com/dequelabs/axe-core) for end-to-end and accessibility tests
- Cloudflare Workers static assets for hosting, deployed from GitHub Actions
- Node 24 and pnpm 11

## Local development

```sh
pnpm install
pnpm dev          # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `pnpm lint` | Biome lint and format check (`pnpm format` fixes what it can) |
| `pnpm check` | Astro and TypeScript checks |
| `pnpm test` | Unit tests |
| `pnpm build` | Build the site into `dist/` |
| `pnpm preview` | Serve `dist/` with `wrangler dev`, the same way Cloudflare does |
| `pnpm test:e2e` | Playwright smoke and accessibility tests against `dist/` (run `pnpm build` first). Starts its own `wrangler dev` on port 8788, so port 8788 must be free |

The first time you run the end-to-end tests, install the browser with `pnpm exec playwright install chromium`.

To try the analytics beacon locally, copy `.env.example` to `.env` and fill in the token. Leave it empty otherwise.

## Where content lives

- `src/data/resume/resume.json`, `src/data/resume/meta.json` and `public/Tien_Cheng_Oh_CV.pdf` are the Resume snapshot, and the only files the sync owns. **Don't edit them by hand.** They are overwritten by every sync from the resume repo. To change a job, a date, or a bullet, change the Resume.
- `src/data/resume/schema.json` sits beside them but is not synced. It is generated from `src/lib/resume-schema.ts` by `pnpm gen:schema` and committed; CI fails if the committed copy is stale.
- `src/data/site.ts` holds the introduction, per-role work summaries, projects, leadership, and the extra awards.
- `src/pages/` has the pages themselves. `public/_redirects` keeps old URLs working.

## Resources

`/resources` groups everything worth sharing by course, followed by a General section for material not tied to a course. All of it is listed in `src/data/resources.ts`. The page, its navigation link, the link in the Overview’s Education section and the `/cheatsheets` redirect exist only when something is listed. There is no sync or directory scan.

### Courses

Each entry in `courses` has a code, a title, its `assessments` (with cheatsheets under each), and optional `resources` rows for other course material such as guides, templates or links:

```ts
{
  code: "CS2100",
  title: "Computer Organisation",
  assessments: [
    {
      name: "Finals",
      sheets: [{ slug: "cs2100-finals-main", title: "Finals cheatsheet (main)" }],
    },
  ],
  resources: [
    {
      label: "Guide",
      files: [
        {
          slug: "cs2100-mips-pipeline-guide",
          title: "5-Stage MIPS pipeline overview",
          blurb: "Optional one-line description.",
        },
      ],
    },
  ],
}
```

Assessment `name` and resource row `label` are free text (`Midterm`, `Finals`, `Guide`, `Templates`, …); they are the left-column labels, so each course shows all its material together in page order. The build fails on an empty course, assessment or row, and on duplicate course anchors, labels or slugs. `/resources#cs2100` links to one course; the Courses section keeps `id="cheatsheets"` so `/resources#cheatsheets` keeps working.

### Course cheatsheets

Cheatsheets are the PDFs under an assessment. Each one lives in `cheatsheet-pdfs/<slug>.pdf` and is served at `/cheatsheets/<slug>.pdf`.

1. Review the final PDF for public sharing, including its metadata, annotations and attachments. The build preserves every byte. Keep drafts and source files outside the repository.
2. Create `cheatsheet-pdfs/` at the repository root if needed. Copy the approved PDF there as `<slug>.pdf`. Use a unique slug of lowercase letters and digits separated by optional hyphens, such as `cs1234-finals-graphs`. Keep cheatsheets out of `public/`, which Astro copies in full.
3. Add the PDF to the course’s assessment in `src/data/resources.ts`, in display order:

   ```ts
   {
     name: "Finals",
     sheets: [
       { slug: "cs1234-finals-graphs", title: "Graphs" },
       { slug: "cs1234-finals-dp", title: "Dynamic programming" },
     ],
   }
   ```

   Credits stay in the PDF itself, not on the page. Get a co-author’s agreement before listing it, and leave out sheets with third-party scans or figures you cannot redistribute.

   `name` is free text, so quizzes and practical exams work too. List only courses, assessments and rows that have something to show; the build fails on an empty course, assessment or row.
4. The input directory is ignored by Git, so stage each approved file individually, for example `git add -f -- cheatsheet-pdfs/cs1234-midterm.pdf`, alongside the list change.
5. Run `pnpm build && pnpm test:e2e`. This checks the PDF inventory in `dist/`, the links, accessibility, and the served files against the originals. With `pnpm preview`, follow the links and review each PDF. With nothing listed, expect a 404 at `/resources`.

### Other resource PDFs and links

Non-cheatsheet PDFs live in `resource-pdfs/<slug>.pdf` and are served at `/resources/<slug>.pdf`. List them in a course’s `resources` rows when they belong to that course, or in the top-level `general` array when they are not tied to a course (the General section is hidden while `general` is empty). A row has a `label` and any mix of `files` and `links`:

```ts
{
  label: "Guide",
  files: [
    { slug: "cs2100-mips-pipeline-guide", title: "5-Stage MIPS pipeline overview", blurb: "Optional one-line description." },
  ],
  links: [
    { title: "Setting up a homelab", href: "https://example.com/homelab", blurb: "Optional one-line description." },
  ],
}
```

`href` is a full `https://` URL or a path on this site. Stage each approved PDF individually with `git add -f -- resource-pdfs/<slug>.pdf`; the build fails if a listed file is missing or not a PDF, and on invalid links. Slugs are public URLs, so keep them stable.

The old page address, `/cheatsheets`, redirects to `/resources` whenever that page exists; `astro.config.ts` adds the rule at build time. The slug alone sets the PDF’s URL: retitling or regrouping a resource, or replacing its file, keeps shared links working. Renaming a slug breaks them unless you add a redirect to `public/_redirects`.

## How the resume sync works

My resume lives in a private repository as RenderCV YAML. When it changes on `main`, that repo's CI renders the published variant, strips the phone number and anything private, checks the result against `src/data/resume/schema.json`, and pushes a `chore(resume): sync from resume@<sha>` commit here with a deploy key. That commit then deploys like any other.

The schema file is the contract between the two repos, and it is owned here. To change it:

1. Edit the Zod source in `src/lib/resume-schema.ts`.
2. Run `pnpm gen:schema` to regenerate `src/data/resume/schema.json`.
3. Commit both files together.
4. Then, if the export has to change to match, update the resume repo.

The reasoning, and the options we turned down, are in [ADR 0001](docs/adr/0001-resume-sync-push-json.md).

## Deploying

`.github/workflows/ci.yml` runs lint, type checks, unit tests, the build, and the Playwright suite on every pull request and every push to `main`. When those pass:

- a push to `main` deploys to production with `wrangler deploy`;
- a pull request gets a Worker Preview named `pr-<number>`, and a comment with its URL. The preview is deleted when the pull request closes.

Pull requests from forks and Dependabot get the checks but no preview. The workflow needs two repository secrets, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and reads the optional variable `PUBLIC_CF_ANALYTICS_TOKEN` at build time. You can also run the workflow by hand on `main` to rebuild and redeploy. Why Workers and Actions instead of Pages: [ADR 0002](docs/adr/0002-workers-via-actions.md).

## After merging the rebuild

A few steps have to be done by hand, once, in the Cloudflare and GitHub dashboards. The wizard walks through them in order, opens each page, and sets the secrets for you:

```sh
./scripts/setup-wizard.sh      # or ./scripts/setup-wizard.sh 5 to resume at stage 5
```

1. Create a Cloudflare API token and set the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets.
2. Run one `wrangler deploy` with your own login to create the Worker, and check it on `*.workers.dev`.
3. Merge the portfolio PR and watch the first production deploy.
4. Move `tiencheng.dev` from the Pages project to the Worker (a few minutes of certificate downtime).
5. Add the `tiencheng.dev` custom-domain route to `wrangler.jsonc`.
6. Turn off the Pages project's git builds.
7. Create the resume-sync deploy key: write access here, private key stored as `PORTFOLIO_DEPLOY_KEY` in the resume repo.
8. Merge the resume PR and watch the first sync.
9. Turn on Cloudflare Web Analytics and set the `PUBLIC_CF_ANALYTICS_TOKEN` variable.
