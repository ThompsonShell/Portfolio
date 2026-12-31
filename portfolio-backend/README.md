# Portfolio Backend

Django REST API for the ThompsonShell portfolio website.

## Tech Stack

- **Framework:** Django 4.2 + Django REST Framework
- **Database:** PostgreSQL (configured via `DB_*` environment variables)
- **File Storage:** Local filesystem (optional Cloudinary support)
- **Deployment:** Docker Compose or `deploy.sh`, behind the server's own PostgreSQL and nginx

## Quick Start (Local)

### Prerequisites

- Python 3.11+
- PostgreSQL

### Setup

```bash
# 1. Clone and enter the backend directory
cd portfolio-backend

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate   # Linux/macOS
# venv\Scripts\activate    # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment
cp .env.example .env
# Edit .env with your settings (at minimum SECRET_KEY and DB_* settings)

# 5. Create the database
# Make sure PostgreSQL is running and the database/user from DB_* settings exist.

# 6. Run migrations
python manage.py migrate

# 7. Seed sample data (optional, empty databases only)
python manage.py seed_data

# 8. Start the dev server
python manage.py runserver
```

The API will be available at `http://localhost:8000/api/`.

## Tests

The database user needs permission to create the temporary test database (`CREATEDB`).

```bash
python manage.py test
```

## Docker Compose

Run from the repository root. This starts the API and the frontend; PostgreSQL and nginx must
already be running on the host.

```bash
docker compose up -d --build
```

- API: `http://localhost:8000/api/`
- Django Admin: `http://localhost:8000/admin/`

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `SECRET_KEY` | **Yes** | — | Django secret key |
| `DEBUG` | No | `False` | Django debug mode |
| `ALLOWED_HOSTS` | No | `localhost,127.0.0.1` | Comma-separated allowed hosts |
| `CSRF_TRUSTED_ORIGINS` | No | — | Comma-separated origins trusted for admin forms, e.g. `https://asilbek.me` |
| `DB_NAME` | **Yes** | `portfolio_db` | PostgreSQL database name |
| `DB_USER` | **Yes** | `portfolio_user` | PostgreSQL user |
| `DB_PASSWORD` | **Yes** | `changeme` | PostgreSQL password |
| `DB_HOST` | **Yes** | `localhost` | PostgreSQL host |
| `DB_PORT` | **Yes** | `5432` | PostgreSQL port |
| `CLOUDINARY_CLOUD_NAME` | No | `""` | Cloudinary cloud name (leave empty for local storage) |
| `CLOUDINARY_API_KEY` | No | `""` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | `""` | Cloudinary API secret |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:3000` | Comma-separated allowed CORS origins |
| `EMAIL_HOST` | No | `smtp.gmail.com` | SMTP host |
| `EMAIL_PORT` | No | `587` | SMTP port |
| `EMAIL_USE_TLS` | No | `True` | SMTP TLS flag |
| `EMAIL_HOST_USER` | No | `""` | SMTP username. No mail is sent unless this and the password are set |
| `EMAIL_HOST_PASSWORD` | No | `""` | SMTP password |
| `DEFAULT_FROM_EMAIL` | No | — | From address for sent emails |
| `ADMIN_NOTIFICATION_EMAIL` | No | `""` | Where coffee-request notifications go. Empty turns them off |
| `JWT_ACCESS_HOURS` | No | `12` | Access-token lifetime; must outlast the longest video upload |
| `TUSD_WEBHOOK_SECRET` | No | `""` | Shared secret for the optional tusd webhook |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/works/` | List works (`?type=`, `?tag=`, `?featured=true`) |
| `GET` | `/api/works/{slug}/` | Work detail |
| `GET` | `/api/mentors/` | List mentors (`?featured=true`) |
| `GET` | `/api/blog/` | List published posts; drafts and future-dated posts are hidden |
| `GET` | `/api/blog/{slug}/` | Post detail |
| `POST` | `/api/blog/{slug}/view/` | Count a view, once per visitor |
| `GET` | `/api/lectures/` | List lectures (`?category=`, `?course=`, `?search=`) |
| `GET` | `/api/lectures/{id}/` | Lecture detail (with prev/next) |
| `POST` | `/api/lectures/{id}/view/` | Count a view, once per visitor |
| `GET` | `/api/courses/` | List courses (`?category=`, `?featured=true`) |
| `GET` | `/api/courses/{slug}/` | Course with its lectures |
| `GET` | `/api/about/` | Bio, experiences, and skills |
| `GET` | `/api/stats/` | Site-wide totals |
| `POST` | `/api/coffee-requests/` | Submit a coffee meeting request |
| `POST` | `/api/auth/token/` | Get a JWT (`access`, `refresh`) |
| — | `/api/upload/…` | Video uploads, see [CHUNKED_UPLOAD_SETUP.md](../CHUNKED_UPLOAD_SETUP.md) |
| `GET` | `/api/projects/` | Deprecated, replaced by `/api/works/` |

Lists return 20 rows per page (`?page=2`). Add `?lang=uz` or `?lang=en` to choose the language.
Creating, editing and deleting lectures through the API requires an admin account.

## Management Commands

```bash
python manage.py createsuperuser   # Create an admin account
python manage.py seed_data         # Fill an empty database with sample data
```

`seed_data` **deletes** existing posts, projects, lectures and experiences. It therefore stops if
the database already has content; `--force` overrides that. Never run it in production.
