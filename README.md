# Pulse

**Social, calmly.** A portfolio-ready social platform you can clone, seed, and demo in minutes.

Pulse is a fully functional Next.js (App Router) SaaS demo with authentication, a live feed, profiles, follows, notifications, and an offline-friendly AI caption helper. Built to show production-minded full-stack judgment — not a feature landfill.

> Folder on disk may be named `Social Madia LATFORM` (legacy typo). The product brand is **Pulse**.

![Stack](https://img.shields.io/badge/Next.js-15-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Prisma](https://img.shields.io/badge/Prisma-SQLite-2D3748) ![Tailwind](https://img.shields.io/badge/Tailwind-4-38BDF8)

## Why this exists

Recruiters and hiring managers should be able to:

1. Clone the repo
2. Run three commands
3. Walk a real social loop: **publish → like → comment → follow → notification**

Every primary CTA works. Demo credentials are seeded. No Docker required.

## Features

- **Auth** — email/password with signed HTTP-only session cookies (`jose` + `bcryptjs`)
- **Feed** — create posts, optimistic likes, threaded comments
- **Profiles** — public pages with stats, bio editing, follow/unfollow
- **Notifications** — likes, comments, and follows with unread badges
- **Caption helper** — offline suggestions by default; optional OpenAI if `OPENAI_API_KEY` is set
- **Content moderation stub** — lightweight server-side filter before posts land
- **Local-first data** — Prisma + SQLite + rich seed data

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 App Router |
| Language | TypeScript |
| Styling | Tailwind CSS 4 + custom design tokens |
| Database | SQLite via Prisma |
| Auth | Custom JWT cookies (no third-party auth required) |
| Validation | Zod |
| AI | Optional OpenAI, graceful offline fallback |

## Quick start

**Requirements:** Node.js 20+ and npm.

```bash
# 1. Install
npm install

# 2. Configure env
cp .env.example .env

# 3. Create DB + seed demo users/posts
npm run db:setup

# 4. Develop
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Default `file:./dev.db` (SQLite under `prisma/`) |
| `AUTH_SECRET` | Yes | Signs session cookies — use a long random string |
| `OPENAI_API_KEY` | No | Live caption suggestions; empty → offline templates |

### Demo accounts

Password for all accounts: `password123`

| Email | Username |
| --- | --- |
| `alex@pulse.app` | `alex` |
| `jordan@pulse.app` | `jordan` |
| `sam@pulse.app` | `sam` |
| `riley@pulse.app` | `riley` |

Login is prefilled with Alex for a fast first run.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start local server (Turbopack) |
| `npm run build` | Generate Prisma client + production build |
| `npm run start` | Serve production build |
| `npm run db:setup` | `prisma db push` + seed |
| `npm run db:seed` | Re-seed demo data |
| `npm run lint` | ESLint |

## Optional AI captions

Leave `OPENAI_API_KEY` empty and the caption helper uses curated offline templates.

To enable live suggestions:

```env
OPENAI_API_KEY=sk-...
```

If the API fails or the key is missing, Pulse falls back silently — demos never break.

## Project structure

```text
src/
  app/                 # App Router pages + server actions
  components/          # UI + social components
  lib/                 # auth, db, posts, ai, notifications
prisma/
  schema.prisma        # data model
  seed.ts              # demo users, posts, follows, alerts
```

## Design notes

Pulse intentionally avoids the “AI purple SaaS” look. The UI uses Syne + Plus Jakarta Sans, cool mist atmospheres, ink/teal/signal-rose accents, and motion that supports hierarchy (page rise + pulse mark) rather than decoration noise.

## Production notes (honest scope)

Pulse is a hiring portfolio demo. It intentionally omits:

- Email verification / password reset
- Image uploads / media CDN
- Real-time websockets
- Rate limiting beyond basic validation
- Multi-tenant billing

Those are natural next steps if this were productized.

## Author

Built as a full-stack portfolio project. See [`FORAshraf.md`](./FORAshraf.md) for architecture decisions, trade-offs, and lessons learned.

## License

MIT — use it, fork it, learn from it.
