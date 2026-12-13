# Deploying MISSION 20

The public site is a static Next.js build with one server action (the
contact form). The family portal and staff console (`/portal`, `/staff`)
render per request. It is designed for Vercel, with Supabase holding contact
requests and family assistance requests, and Resend sending the portal's
email. The portal's own setup is in `docs/family-portal.md`.

**Read this first:** production builds fail on purpose until the launch gate
is clear (ADR-007). Today it reports about 40 blockers, all of them things only
MISSION 20 can supply or approve: company facts, reviewers, approvals, legal
counsel and the contact service. Preview deployments build normally and show
every placeholder, so the site can be reviewed safely before launch.

## 1. Vercel

1. In Vercel, **Add New → Project** and import `roff-jr/mission20-website`.
2. Framework preset: **Next.js**. Leave the build command as `npm run build`
   (it runs the launch gate after the build). Node version comes from `.nvmrc`.
3. Until launch, skip production builds with **Settings → Git → Ignored Build
   Step**, set to:
   `if [ "$VERCEL_ENV" = "production" ]; then exit 0; else exit 1; fi`.
   Pushes to `main` are then skipped instead of failing at the gate; previews
   (any branch, or **Create Deployment** with `main` as a preview) build in
   report mode. This is how the project is set up now.
4. Add the environment variables below, per environment.

| Variable                     | Production        | Preview                     | Notes                                                          |
| ---------------------------- | ----------------- | --------------------------- | -------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`       | Required          | Optional                    | Canonical origin, e.g. `https://www.example.com`               |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` at launch  | `false`                     | Search engines stay out unless this is `true` in production    |
| `SUPABASE_URL`               | Required          | A separate project, or none | Without it the form says it isn't connected and stores nothing |
| `SUPABASE_SERVICE_ROLE_KEY`  | Required (secret) | As above                    | Server only. Never prefix with `NEXT_PUBLIC_`                  |
| `RATE_LIMIT_SALT`            | Required (secret) | Recommended                 | 32+ random characters                                          |
| `SUPABASE_PUBLISHABLE_KEY`   | Required          | Same project, or none       | Family portal. Public by design; RLS protects the data         |
| `RESEND_API_KEY`             | Required (secret) | Recommended                 | Family portal emails (consent, updates, staff notices)         |
| `FAMILY_EMAIL_FROM`          | Required          | As above                    | Sender on a domain verified in Resend                          |
| `FAMILY_NOTIFY_TO`           | Required          | As above                    | Staff inbox for new requests and family replies                |

The build validates these on start and refuses a secret that's been made
public by mistake. The 3D room, the stills and the planning console need
nothing: they run entirely in the browser.

## 2. Supabase

1. Create a project (a region close to your visitors).
2. Run `supabase/migrations/0001_contact_requests.sql` in the SQL editor, or
   `supabase db push` with the CLI. It creates one table with row level
   security on and no policies: only the server, using the service key, can
   write to it.
3. Copy the project URL and the **service role** key into Vercel (above).
4. Once MISSION 20 confirms the retention period in the privacy notice,
   schedule the deletion job shown at the end of the migration.
5. For the family portal, apply `0002` and `0003` as well, then follow
   `docs/family-portal.md` (email settings, redirect URLs, the first
   administrator, retention). These are already applied on the current
   project.

## 3. What only MISSION 20 can do before launch

Run `npm run launch:check` (or read the end of any build log) for the live
list. In groups:

| What                         | Where                              | Who                                           |
| ---------------------------- | ---------------------------------- | --------------------------------------------- |
| Company facts                | `src/config/company.ts`            | MISSION 20                                    |
| Reviewers                    | `content/reviewers.yaml`           | Benefits, financial, community reviewers      |
| Disclaimer approvals         | `src/config/disclaimers.ts`        | Financial reviewer                            |
| Copy deck approvals          | `src/copy/*.ts` (`approvals`)      | The roles each deck names                     |
| Legal documents              | `src/copy/legal.ts` (`counsel`)    | Qualified legal counsel                       |
| Retirement systems           | `src/config/retirement-systems.ts` | Benefits reviewer                             |
| Benefit and resource entries | `content/*.mdx`                    | Writers, then the reviewers                   |
| Contact service, site URL    | Vercel environment variables       | Whoever owns the Vercel and Supabase accounts |

## 4. Launch

1. `npm run launch:check` reports no blockers.
2. Set `NEXT_PUBLIC_ALLOW_INDEXING=true` for Production.
3. Clear the Ignored Build Step (Settings → Git) and redeploy `main`. The
   production build runs the gate in strict mode.
4. Add the domain in Vercel and follow its DNS instructions.
5. After the first production deployment: submit the sitemap
   (`/sitemap.xml`) in search consoles, send a test contact message and check
   it arrives in Supabase.

## 5. After launch

- **Content review dates:** the scheduled workflow
  (`.github/workflows/content-review.yml`) fails when an entry is due for
  review. Entries past their grace period drop out of listings on their own.
- **The room:** after changing the scene, its lighting or its shots, run
  `npm run render:stills` and commit the images (tests check they match).
- **Budgets:** the end-to-end suite fails if a change crosses a performance
  budget (ADR-021). Treat that as a decision, not an obstacle.
