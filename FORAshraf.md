# FORAshraf: Building Pulse from an Empty Folder

Imagine a recruiter has twelve tabs open. Eleven of them are half-finished CRUD apps with purple gradients and a “Coming soon” button that does nothing. The twelfth is **Pulse** — they clone it, run three commands, sign in as `alex@pulse.app`, publish a post, get a like notification, and think: *this person ships*.

That’s the whole thesis of this project.

---

## 1. Introduction — what Pulse actually is

Pulse is a calm social media SaaS demo built with **Next.js App Router**, **TypeScript**, **Tailwind**, and **Prisma + SQLite**. It isn’t trying to be Twitter. It’s trying to be a *credible portfolio product*: real auth, real relationships, real feed loops, and documentation that treats the reader like a peer.

The brand name is intentional. “Pulse” is short, memorable, and thematically tied to signal vs. noise — which also guided the product scope. We kept the loops that matter (post, like, comment, follow, notify) and cut the vanity features that would make the demo brittle.

If social apps are cities, Pulse is a well-lit neighborhood you can walk in an afternoon — not a megacity with unfinished subway lines.

---

## 2. Technical architecture

### The big picture

```text
Browser
  │
  ├─ Server Components (pages) ──► Prisma ──► SQLite (dev.db)
  │         ▲
  │         │ revalidatePath
  │         │
  └─ Client Components ──► Server Actions ──► Auth / AI / Social logic
                              │
                              └─ HTTP-only JWT cookie (jose)
```

Pulse leans into the App Router strengths:

1. **Server Components** fetch the feed, profile, and notifications close to the database.
2. **Server Actions** mutate state (create post, toggle like, follow, update profile).
3. **Client islands** handle optimistic UI and forms (`Composer`, `PostCard`, `AuthForm`).
4. **SQLite** keeps the demo portable — one file, no Docker, no hosted DB account.

### Auth without a third-party tax

We skipped NextAuth/Clerk on purpose. For a clone-and-run portfolio piece, third-party auth often becomes “create an account with us before you can see my homework.”

Instead:

- Passwords hashed with `bcryptjs`
- Sessions are JWTs signed with `AUTH_SECRET`, stored in an HTTP-only cookie
- `getSessionUser()` is the gatekeeper used by pages and actions

Is this Auth0? No. Is it honest, understandable, and demoable in sixty seconds? Yes.

### Social graph as data, not vibes

The schema is small but relationally real:

- `User` owns `Post`, `Comment`, `Like`
- `Follow` is a join table with a unique `(followerId, followingId)`
- `Notification` records likes/comments/follows with an actor + recipient

Notifications are created in the same mutation path as the social action. That sounds obvious until you’ve seen apps where “notifications” are a static mock list that never updates. Pulse refuses that theater.

### The AI feature that doesn’t break the demo

`src/lib/ai.ts` has two personalities:

1. **Offline** — templated caption suggestions (default)
2. **OpenAI** — optional, if `OPENAI_API_KEY` exists and the request succeeds

If the network fails, the key is missing, or the response is weird JSON, we fall back. Demo resilience beats AI theater. There’s also a tiny moderation stub so “content safety” isn’t just a README bullet.

---

## 3. Codebase structure

```text
Social Madia LATFORM/          ← folder name kept as-is (legacy typo, don’t rename)
├── README.md                  ← hiring-facing quick start
├── FORAshraf.md               ← this deep dive
├── .env.example               ← safe template, no secrets
├── prisma/
│   ├── schema.prisma          ← models + indexes
│   └── seed.ts                ← demo users, posts, follows, alerts
└── src/
    ├── app/
    │   ├── actions/           ← auth + social server actions
    │   ├── feed/              ← main authenticated home
    │   ├── login|register/
    │   ├── notifications/
    │   ├── settings/
    │   └── u/[username]/     ← public profiles
    ├── components/            ← UI + social widgets
    └── lib/                   ← db, auth, posts, ai, notifications, utils
```

### How a request flows (example: liking a post)

1. `PostCard` (client) optimistically flips heart state.
2. `toggleLikeAction` (server) verifies the session cookie.
3. Prisma creates/deletes a `Like`.
4. If it’s a new like, `createNotification` fans out to the post author.
5. `revalidatePath` refreshes feed/notifications caches.

That path is the recruiter demo. Practice it.

---

## 4. Technologies used (and why)

| Tech | Version-ish | Why we picked it |
| --- | --- | --- |
| Next.js App Router | 15.5 | Modern React full-stack default for portfolio SaaS |
| TypeScript | 5.x | Catch the dumb bugs before the demo |
| Tailwind CSS | 4 | Fast UI iteration without CSS sprawl |
| Prisma | 6.x | Ergonomic ORM; pinned away from Prisma 7 config churn |
| SQLite | file DB | Zero-ops local demo |
| jose | 6.x | Small JWT toolkit, no auth framework lock-in |
| bcryptjs | 3.x | Portable password hashing |
| Zod | 4.x | Boundary validation for forms/actions |
| date-fns | 4.x | Human relative timestamps |
| lucide-react | latest | Clean icons without emoji clutter |
| Syne + Plus Jakarta Sans | Google Fonts | Distinctive type — not Inter/Roboto defaults |

---

## 5. Technical decisions & trade-offs

### Decision: custom cookie auth vs NextAuth

**Chose custom.** NextAuth is great when you need providers and session adapters. Here it would add config surface area without improving the portfolio story. The trade-off is we don’t get battle-tested OAuth flows — acceptable for a local demo.

### Decision: Server Actions vs REST route handlers

**Chose Server Actions** for mutations. They colocate with forms, reduce boilerplate, and play nicely with `revalidatePath`. Trade-off: harder to call from a mobile client later. If Pulse became a real product with native apps, we’d extract a proper API layer.

### Decision: SQLite vs Postgres

**Chose SQLite** for recruiter ergonomics. Postgres is “more production,” but if the first five minutes of your README are Docker Compose rituals, many people bounce. SQLite is the on-ramp; Postgres can be the upgrade path.

### Decision: distinctive UI, not “AI purple”

Design constraints mattered as much as code:

- Cool mist atmospheres + ink/teal/signal-rose
- Syne for brand moments, Plus Jakarta for UI
- Avoid cream+terracotta and purple-on-white clichés
- Primary CTAs always do something (no decorative buttons)

### Decision: optimistic likes

Likes feel dead without optimism. We used `useOptimistic` so the heart responds immediately, then reconcile with the server. Trade-off: rare desync if the action fails mid-flight — we accept that for demo feel, and could add rollback toasts later.

---

## 6. Lessons learned (the fun / painful bits)

### Bug: npm package name vs folder name

`create-next-app` refused to scaffold directly into `Social Madia LATFORM` because npm names can’t have spaces/capitals. We scaffolded into a temp folder and moved files. Lesson: **folder names and package names are different contracts.** Keep the weird folder (as required), clean the `package.json` name (`pulse`).

### Bug: Prisma config file poisoned `next build`

A generated `prisma.config.ts` typed `process.env.DATABASE_URL` as `string | undefined`, and Next’s typecheck included it — build failed after a successful compile. Fix: delete the unnecessary config and let Prisma 6 load `.env` the classic way. Lesson: **generated tooling files are not free; they can break your build graph.**

### Bug: corrupted `node_modules` mid-downgrade

Downgrading Prisma 7 → 6 mid-install left tar extraction errors. Clean fix: delete `node_modules` + lockfile, reinstall. Lesson: when dependency trees thrash, **don’t debug ghosts — reset the install.**

### Pitfall: “AI feature” that requires a key

If your portfolio AI feature dies without an API key, your demo dies in the interview room. Offline fallback isn’t a compromise — it’s product thinking.

### How good engineers think (patterns this project reinforces)

1. **Demo path first.** Design the five-minute walkthrough before the architecture diagram.
2. **Graceful degradation.** Optional services must fail closed to a working baseline.
3. **Small honest scope beats bloated fiction.** Follow/notify/post is more impressive than half-built Stories.
4. **Delete dead CTAs.** If it looks clickable, it must work.
5. **Document for humans.** README for speed, FORAshraf for depth.

---

## 7. Best practices & patterns that worked

### Patterns worth stealing

- **Singleton Prisma client** (`src/lib/db.ts`) to avoid hot-reload connection explosions
- **ActionState objects** (`{ error?, success? }`) for form feedback without toast libraries
- **Seed script as product** — seeded follows/likes/comments make the first login feel alive
- **Design tokens in CSS variables** — swap brand colors without hunting classNames
- **`revalidatePath` after mutations** — keep RSC pages honest

### Development workflow

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Production check before you call it done:

```bash
npm run build
```

### What we’d harden for production

- Rotate `AUTH_SECRET`, add CSRF strategy for cookie mutations if exposing broadly
- Rate-limit auth + post creation
- Move to Postgres + migrations in CI
- Add image uploads with virus scanning / size limits
- Real notification fanout (queues) once volume exists
- E2E tests for the recruiter path (Playwright)

---

## Closing note

Pulse started as an empty directory with a typo in the folder name. It ends as a coherent social product you can run offline. That’s the engineering story worth telling: not “I used seventeen frameworks,” but “I made trade-offs, kept the demo honest, and left a trail another engineer can follow.”

If you’re Ashraf reading this later — walk the demo cold every few weeks. If it still feels crisp, the portfolio piece is doing its job.

---

## Workspace cleanup (GitHub push prep) — 2026-08-02

This project lived on an external volume where local installs had ballooned. Before pushing to GitHub, regenerable junk was wiped so the repo is source-only.

### What was deleted (safe / regenerable)

| Item | Approx. size removed | Why |
|------|----------------------|-----|
| `node_modules/` | ~35G | Dependencies — recreate with `npm install` |
| `.next/` | ~271M | Next.js build cache — recreate with `npm run build` / `npm run dev` |
| `.swc/`, `*.tsbuildinfo` (when present) | small | Compiler caches |
| `.DS_Store`, `._*` AppleDouble sidecars | small | macOS metadata noise on external drives |

### What was kept

- All application source (`app/`, `src/`, `components/`, etc.)
- `package.json` + lockfile
- Prisma schema / migrations
- Local `.env` files (left on disk for your machine, **still gitignored** — never commit them)
- `.git` history

### Gitignore hardening

`.gitignore` already excluded `node_modules/`, `.next/`, and `.env`. It was updated to also ignore:

- `._*` / `.AppleDouble` (macOS resource-fork junk)
- `.swc/` (SWC cache)

### How to get a working tree again

```bash
npm install
npm run dev
```

If Prisma is involved: `npx prisma generate` (and migrate/seed as your README says).

### Lesson

Treating `node_modules` and `.next` as disposable is non-negotiable for GitHub. On fat external volumes, AppleDouble `._*` files can multiply into hundreds of thousands of tiny sidecars — ignore them early so they never hitch a ride into a commit.
