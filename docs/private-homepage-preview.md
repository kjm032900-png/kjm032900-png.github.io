# Private homepage preview — safe setup (2026-12-01)

## Current status
- The public GitHub Pages production site continues to deploy from `main`.
- This branch prepares review controls only. **A private browser preview is not deployed yet.**
- The current repository is PUBLIC. Its other branches, PR diffs, and workflow logs are also not private. Do not place unreleased promotions, staff-only data, approval tokens, or personal information here.
- `.github/workflows/homepage-preview-check.yml` runs validations on pull requests; it does **not** deploy, upload draft artifacts, or touch Cloudflare/CRM.

## Target workflow
1. Edit the site only in a separately created PRIVATE preview repository (or another private build store).
2. Automatically validate changed files, JS syntax, links, mobile/desktop layout and private asset exclusions.
3. Build a standalone site preview and deploy to a separate Cloudflare Pages project behind Cloudflare Access (identity-restricted, deny-by-default). Never deploy a draft to the GitHub Pages production repository.
4. Verify that unauthenticated access is denied and authorized owner access works before sharing a preview URL. Ensure the preview has `X-Robots-Tag: noindex` and `robots.txt` disallow as secondary protections; those headers are NOT authentication.
5. Owner reviews in PC/Galaxy, requests revisions until satisfied, then explicitly approves.
6. Only after explicit approval and passing checks, copy verified changes back to a production PR and merge to `main`.
7. Confirm live site and keep a rollback commit.

## Prerequisites to activate actual private preview
- A private source repository or truly private build source.
- Cloudflare Pages project configured for preview **with Cloudflare Access identity restriction before any deployment**.
- Cloudflare API token, account ID and intended preview project set up as GitHub Actions secrets *in the private repository* (do not commit them).
- Protected production branch requiring approval, where available.

## Restrictions
- Preserve public vehicle catalogue, colour guide, vehicle-share IDs and protected approach-book redirects.
- Do not alter or migrate CRM Workers, D1 database, credentials or customer data.
- Internal SC incentive/partner-only promotion documents must never be copied to public or preview bundles without authorization.
