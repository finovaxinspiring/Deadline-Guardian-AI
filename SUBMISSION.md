# Deadline Guardian AI competition submission

**Entry** Kiroween 2026 · Costume Contest

**Release branch** `release/competition` · Built from verified checkpoint `ee5c9c9`

Devpost lists the deadline as **5 December 2026 at 03:30 IST** and requires a public GitHub repository, a working app URL, and a public YouTube demo. The rules also require a new project built during the submission period and disclosure of pre-existing work. Historical project records contain 2025 dates. Confirm the actual creation timeline and resolve that discrepancy before attesting to eligibility. [Official Kiroween rules](https://kiroween.devpost.com/rules)

## Entry description

Deadline Guardian AI is a Halloween-themed command center for students and job seekers. It turns pasted opportunity emails into reviewable deadlines and action items, highlights likely duplicates, and lets users track the opportunities they choose in a dashboard, calendar, and analytics view. Email analysis uses local parsing and matching rules. Saved opportunities stay in browser storage.

Kiro CLI created the original specifications, steering, and application and started Autopilot. Codex completed the interrupted Phase 4B integration and prepared this release. [Kiro usage](./KIRO_USAGE.md) · [Codex recovery](./CODEX_RECOVERY.md) · [MIT license](./LICENSE)

## Judging materials

- [Setup and judging instructions](./README.md#try-it-as-a-judge)
- [Demo script](./DEMO_SCRIPT.md) and [fictional email batch](./demo/autopilot-batch.txt)
- [Submission readiness checklist](./SUBMISSION_CHECKLIST.md)
- **Public GitHub repository, live demo URL, and public YouTube URL** Pending owner publication and recording. Use the actual URLs once verified.

## Owner publication steps

1. Confirm eligibility and the actual public GitHub destination, then approve the local release commit for publication. The local repository currently has no GitHub remote. For an empty, approved GitHub repository, add its actual clone URL and publish the release branch to `main`. Replace the placeholder before running these commands.

   ```sh
   git remote add origin "APPROVED_GITHUB_CLONE_URL"
   git push -u origin release/competition:main
   ```

   For an existing repository, use its approved remote and merge `release/competition` into the default branch through the repository’s normal review process. [Deployment workflow](./.github/workflows/pages.yml)

2. In GitHub, open **Settings → Pages → Build and deployment** and select **GitHub Actions** as the source. Confirm GitHub Pages is available for the selected repository visibility and plan. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. Open **Actions → Deploy to GitHub Pages → Run workflow**, select the default branch, and run it. The workflow runs the tests and uses the configured Pages path for the Vite build. It uploads `dist/` with the MIT license and reports the live URL in the deployment environment. [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Vite base paths](https://vite.dev/guide/static-deploy#github-pages)
4. Open the URL from the successful run in a fresh browser. Verify the app shell and favicon, complete the fictional Autopilot demo, and reload to verify persistence.
5. Record the working app using the demo script and upload the video publicly to YouTube. Keep it under three minutes and use material you have permission to show. Open Kiroween on Devpost, choose **Costume Contest**, and enter the description plus the verified public GitHub, app, and YouTube links. Check their access from a signed-out browser, submit before the deadline, and retain the confirmation. [Official Devpost entry page](https://kiroween.devpost.com/)

GitHub-hosted workflow execution, the live Pages URL, and portal submission are pending the approved destination and owner authorization.
