# Deploying MISSION 20

The MISSION 20 website has two halves. The public pages are static, and their
email links open the visitor's own mail application with a message to
`o20mission@outlook.com`. The applicant portal (`/portal`) and the
administrator pages (`/admin`) need a Supabase project and an email service:
see [applicant-portal.md](applicant-portal.md).

**Read this first:** production builds are intentionally held until the launch
gate is clear. Preview deployments build in report mode so the site can be
reviewed without publishing unfinished company facts, unreviewed legal copy or
unverified claims.

## 1. Vercel

1. The project is connected to `roff-jr/mission20-website`.
2. Keep the framework preset as **Next.js** and the build command as
   `npm run build`.
3. Keep production deployment disabled until the legal and company details
   listed below have been supplied and reviewed. Work on the
   `mission20-consultancy` branch is preview-only.
4. Set the environment variables per environment:

| Variable                     | Production            | Preview  | Notes                                                    |
| ---------------------------- | --------------------- | -------- | -------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`       | Required              | Optional | Canonical site origin after the domain is selected       |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` only at launch | `false`  | Search engines stay out of previews and pre-launch pages |
| The eight portal settings    | Required              | Optional | Listed in [applicant-portal.md](applicant-portal.md)     |

The public pages' email links need none of the portal settings. A setting that
is missing never breaks the site: the portal tells visitors what isn't
available yet, and the launch gate lists what's missing. Pages read the
settings while they build, so redeploy after changing one.

## 2. What MISSION 20 must supply before launch

Run `npm run launch:check` and resolve the remaining blockers. At minimum:

| Item                         | Where                                     | What is needed                                                                            |
| ---------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| Registered business identity | `src/config/company.ts`                   | Legal entity name and relevant business registration details                              |
| Contact and privacy facts    | `src/config/company.ts` and legal copy    | Business address or approved contact location, response expectations and retention policy |
| Attorney partner details     | Legal copy / approved company information | Attorney's name, licensing jurisdiction and approved description of the relationship      |
| Legal documents              | `src/copy/legal.ts`                       | Review and approval by qualified U.S. counsel                                             |
| Public-facing claims         | Homepage and service copy                 | Counsel review of service scope, referral wording and all military-process descriptions   |
| Brand and website details    | Vercel                                    | Final domain and production URL                                                           |

Do not publish invented names, credentials, addresses, legal registrations,
government affiliations or success statistics.

## 3. Legal and service boundaries

- MISSION 20 is an independent consultancy, not a military authority or law
  firm.
- Military leave, retirement, medical separation and benefits decisions remain
  with the appropriate official military authorities.
- No approval or outcome is guaranteed, and official procedures cannot be
  bypassed.
- Legal advice and representation are provided only by an independent
  appropriately licensed attorney under a separate engagement.
- Do not ask visitors to email sensitive identifiers, credentials, medical
  records or military documents. Documents a case needs go in the portal.

## 4. Launch

1. Confirm `npm run launch:check` reports no blockers.
2. Have qualified U.S. counsel approve the website's disclosures, privacy
   notice, terms and descriptions of legal coordination.
3. Confirm the attorney partner's name, jurisdiction and permission to describe
   the relationship publicly.
4. Add the final domain in Vercel and configure its DNS.
5. Set `NEXT_PUBLIC_SITE_URL` to the final canonical origin.
6. Set `NEXT_PUBLIC_ALLOW_INDEXING=true` only after the production site and
   legal pages have been approved.
7. Enable the production branch/deployment and test every email link, mobile
   navigation, legal page and accessibility state.

## 5. After launch

- Review service descriptions and official military references when relevant
  rules or procedures change.
- Keep the privacy notice aligned with the actual email and document-handling
  practices.
- Do not collect sensitive documents until an appropriate secure collection
  process has been implemented and reviewed.
