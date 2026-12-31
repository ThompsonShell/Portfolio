# asilbek.me — Portfolio

Source of [asilbek.me](https://asilbek.me): projects, blog, video lectures, mentors, a
coffee-meeting form and the "60 SOL" DevOps log. The site is available in Uzbek and English.

| Folder | What it is |
|---|---|
| [`portfolio-backend/`](portfolio-backend/README.md) | Django REST API and admin (port 8000) |
| `portfolio-frontend/` | Next.js 14 site (port 3000) |
| `design/` | Design prototypes; not part of the running site |
| `nginx-portfolio.conf` | Reverse proxy that serves both apps under one domain |
| `docker-compose.yml`, `deploy.sh` | The two ways to deploy |

Video uploads are described in [CHUNKED_UPLOAD_SETUP.md](CHUNKED_UPLOAD_SETUP.md).

## Local development

Set up the API first by following the [backend README](portfolio-backend/README.md). Then:

```bash
cd portfolio-frontend
cp .env.local.example .env.local
npm ci
npm run dev
```

Open <http://localhost:3000>.

`NEXT_PUBLIC_API_URL` in `.env.local` is the API address **as seen from the browser**. Next.js
writes it into the bundle at build time, so rebuild after changing it.

## Deployment

PostgreSQL and nginx run on the server itself, not in containers.

1. Create `portfolio-backend/.env` from `.env.example` and fill it in.
2. Create `portfolio-frontend/.env.local` with `NEXT_PUBLIC_API_URL=https://asilbek.me/api`.
3. Install `nginx-portfolio.conf`, correct the paths marked `<-- server path`, and reload nginx.
4. Start the apps with **one** of these:

```bash
docker compose up -d --build   # containers
```

```bash
./deploy.sh                    # directly on the server
```

`./deploy.sh` also accepts `start`, `stop`, `restart`, `status` and the `docker-*` commands
listed at the end of the script.

Migrations run on every deploy. Sample data does not: `seed_data` deletes existing content, so
run it by hand and only on an empty development database.

## Updating the DevOps log

The `/devops` pages are generated from `portfolio-frontend/lib/sol.ts`. Add one entry per day to
`SOL_LOG`, then rebuild the frontend.

## Secrets

- Real values belong only in `.env` and `.env.local`. Both are git-ignored; only the
  `.example` templates are committed.
- Everything named `NEXT_PUBLIC_*` is visible to visitors. Never put a secret in it.
- Do not commit database dumps. They contain password hashes and visitors' personal data.
