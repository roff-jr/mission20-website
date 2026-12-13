# MISSION 20

_Your Service. Your Benefits. Your Next Mission._

The website for MISSION 20, an independent retirement-planning and
financial-education platform for service members.

**Status:** all thirteen phases built, plus phase F1 of Military Family
Assistance (`/family`, ADR-023). Production launch waits on what only
MISSION 20 can supply: company facts, expert reviewers (benefits, financial,
community and legal) and their approvals, legal counsel and the contact service (`npm run launch:check`;
[`docs/deployment.md`](docs/deployment.md)). The design system's living
reference is at `/system` (development and preview deployments).

## Documents

- [`docs/creative-direction.md`](docs/creative-direction.md): First Light, the visual language, voice and review tests
- [`docs/architecture.md`](docs/architecture.md): stack, structure and architecture decisions
- [`docs/content-workflow.md`](docs/content-workflow.md): how content is written, reviewed, published and updated
- [`docs/deployment.md`](docs/deployment.md): Vercel, Supabase, what blocks launch and how to launch

## Requirements

Node 22.12 or later (see `.nvmrc`).

## Getting started

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

The site runs at http://localhost:3000. Every variable is optional in local development.

## Commands

| Command                   | Purpose                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run dev`             | Development server                                                                                    |
| `npm run build`           | Production build, then the launch gate                                                                |
| `npm run check`           | Types, lint, formatting, unit tests, content and copy checks                                          |
| `npm test`                | Unit tests                                                                                            |
| `npm run test:e2e`        | Playwright smoke + accessibility suite (run `npm run build` first)                                    |
| `npm run generate`        | Regenerate theme CSS, outlined wordmark, logo SVGs and favicon after editing tokens or brand geometry |
| `npm run generate:raster` | Re-render ICO/PNG icons (needs Chromium)                                                              |
| `npm run render:stills`   | Re-render the room's stills after changing the scene, its light or its shots (needs Chromium; ~5 min) |
| `npm run generate:ltc`    | Rewrite the area-light lookup tables after upgrading three.js                                         |
| `npm run check:content`   | Validate content, publication policy and review dates                                                 |
| `npm run check:copy`      | Banned-phrase lint                                                                                    |
| `npm run launch:check`    | What still blocks launch                                                                              |

## Deploying (Vercel)

Step by step in [`docs/deployment.md`](docs/deployment.md). In short:

- Preview deployments build normally. The launch gate reports blockers without failing.
- **Production deployments fail until launch blockers are resolved:** placeholders,
  reviewers, disclaimer approval, verified retirement systems, `NEXT_PUBLIC_SITE_URL`.
  This is deliberate (ADR-007).
- Search engines are kept out unless the deployment is production and
  `NEXT_PUBLIC_ALLOW_INDEXING=true` (ADR-010).
- Set environment variables per environment in Vercel. Never commit real values.

## Ground rules

- Never invent company facts, people, credentials, statistics or testimonials. Use `placeholder("NAME")`.
- Never add a military benefit formula without a sourced, reviewed specification.
- Wording that depends on regulatory status comes from `src/config/business.ts`.
- Content goes through expert review before publication (`docs/content-workflow.md`).
