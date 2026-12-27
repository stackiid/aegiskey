# Deployment and maintenance

Version 5.1 includes a GitHub Pages workflow, a static build and an offline HTML file. See [FORMSPREE.md](../FORMSPREE.md) for the one-line action change and Pages setup. No remote repository, Pages site, custom domain, Formspree recipient or production operator has been configured. Source and a prebuilt dist directory are included. Keep the externally facing project private until name, licensing and legal details are decided.

## Preview

Run npm ci followed by npm run dev for development. For a production rehearsal run npm run build and npm run preview. To inspect the packaged build without Node dependencies, serve dist with python -m http.server 4173 --directory dist and open http://localhost:4173/. Use **release/AegisKey-Preview.html** to open the single-file preview directly. Run `npm run preview:export` after changing source to regenerate both builds.

Serve the full dist folder, including the hashed strength worker module and notices. The production policy requires script loading from the application origin and permits blob and same-origin workers. The document blocks native submission. If a public action is configured, its exact URL is the only allowed contact fetch. Keep this restriction when adding server headers. A meta policy does not control all HTTP headers. The separate vocabulary worker needs the fixed provider URL only for explicit online refresh. Verify local fallback when blocked. Verify the checker after a fresh load and after Clear. The hosted route needs the static module before it can work offline.

Vite uses relative asset paths. A project site can serve the same dist under a repository prefix. A link such as /project/#/generator/pin fetches /project/ before the browser renders the PIN generator. Test root, direct fragments, back/forward navigation, assets and invalid fragments at the real destination before release. Do not invent a canonical URL for an unknown host.

## Release workflow

1. Review a feature branch and lockfile diff. Use npm ci on Node 24. Verify type checking, formatting, lint, all test layers, the dependency audit and a clean production build.
2. Enable Pages with GitHub Actions as source. The pinned workflow verifies pull requests and pushes to main. From Actions, manually run **Verify and publish AegisKey** on the default branch. Its build job checks and packages the site. Only the publish job has Pages and identity write permissions. Confirm HTTPS on the resulting address.
3. Preserve the artifact and source revision for each release. Check real HTTPS, deep links, mobile rendering and policy text after deploying. Verify word API behavior and contact submissions against the approved providers before enabling them.
4. To roll back, redeploy the last verified artifact or revert the release change and rerun checks. Retain enough build information to distinguish content bugs from host configuration problems.

Review package advisories and wordlist provenance on upgrades. Reassess the word service and Formspree terms when providers change. In an incident, stop publication, isolate the affected version, review dependencies and workflow history and prepare a secret-free notice. Operator contact and an escalation channel must exist before release. Monitoring should use synthetic availability checks that never submit user passwords or capture private form text.
