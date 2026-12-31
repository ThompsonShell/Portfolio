# Chunked video upload — stage 1

Uploads 4–5 GB lecture videos in 10 MB chunks over the **tus 1.0.0** protocol and
**resumes** after a dropped connection. This stage only stores the complete file safely;
converting it with FFmpeg to HLS is stage 2.

The Uppy frontend (`@uppy/tus`) sends the file to a tus server, which writes it to
`MEDIA_ROOT/videos/original/`. When it is complete, `VideoUpload.status` becomes
`pending_processing`.

---

## Two options

| | **B — Django tus server (default, in this repo)** | **A — tusd (recommended for heavy load)** |
|---|---|---|
| Who receives the upload | Django (gunicorn) | `tusd`, a separate Go process or container |
| Extra service | none | a tusd container |
| Django's role | receives every chunk | only receives a **webhook** |
| When to use | light to medium load, simple deploy | many parallel or very large uploads |

**Both work with the same Uppy frontend**; only its `endpoint` differs. Option B is already
implemented, and you can switch to A later.

---

## 1. Backend setup

```bash
cd portfolio-backend
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate                 # creates the videos table
python manage.py createsuperuser         # only admins can upload
```

Optional `.env` settings:

```dotenv
# The access token must stay valid for the whole upload (default: 12 hours)
JWT_ACCESS_HOURS=12
# Only needed for option A (tusd)
TUSD_WEBHOOK_SECRET=a-long-random-string
# Must include the domain the frontend is served from
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://asilbek.me
```

## 2. Frontend setup

```bash
cd portfolio-frontend
npm ci
```

`.env.local`:

```dotenv
# In production: https://asilbek.me/api
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

The upload page is **`/admin/upload`** (`app/admin/upload/page.tsx`). It asks for the admin
username and password, stores the resulting JWT in `localStorage`, and then shows the Uppy
Dashboard with its progress bar.

## 3. nginx

Copy `nginx-portfolio.conf` to the server and correct the paths in it:

```bash
sudo cp nginx-portfolio.conf /etc/nginx/conf.d/portfolio.conf
sudo nginx -t && sudo systemctl reload nginx
```

What matters in that file:

- `proxy_request_buffering off` streams each chunk straight to Django.
- The timeouts are long enough for a chunk on a slow connection.
- `client_max_body_size` is `100m`, **not 6 GB**, because nginx only ever sees one 10 MB chunk.
- `/admin/upload` has its own rule. The rest of `/admin` belongs to Django admin, which would
  otherwise answer that URL.

---

## Endpoints (option B)

| Method | URL | Purpose |
|---|---|---|
| `POST` | `/api/upload/tus/` | Create an upload; its URL is returned in `Location` |
| `PATCH` | `/api/upload/tus/<id>/` | Append one chunk at `Upload-Offset` |
| `HEAD` | `/api/upload/tus/<id>/` | Report how much has arrived (`Upload-Offset`), used to resume |
| `GET` | `/api/upload/videos/` | The admin's own uploads with status and progress |
| `GET` | `/api/upload/videos/<id>/` | Status of one upload |
| `POST` | `/api/auth/token/` | Log in and get a JWT (`access`, `refresh`) |

> The original spec used `Content-Range`. `@uppy/tus` does not support that; it speaks the tus
> protocol (`Upload-Offset` / `Upload-Length` headers). Implementing tus 1.0.0 is what lets the
> same frontend work with both Django and tusd.

### How resuming works

After a dropped connection, `@uppy/tus` sends **HEAD** to the saved upload URL and continues from
the `Upload-Offset` it gets back. The frontend needs no extra code beyond `retryDelays` and the
default fingerprint.

---

## Option A — running tusd

### 1) The tusd container (add to `docker-compose.yml`)

```yaml
  tusd:
    image: tusproject/tusd:v2.4.0
    command:
      - -host=0.0.0.0
      - -port=1080
      - -base-path=/files/
      - -upload-dir=/data/videos/original          # same volume as MEDIA_ROOT/videos/original
      - -max-size=6442450944                        # 6 GB
      - -behind-proxy
      - -hooks-http=http://backend:8000/api/upload/tusd-hook/
      - -hooks-http-forward-headers=Authorization   # passes the browser's JWT to Django
      - -hooks-enabled-events=pre-create,post-finish
    volumes:
      - ./portfolio-backend/media:/data
    ports:
      - "1080:1080"
    restart: unless-stopped
```

The backend in this repo's `docker-compose.yml` uses `network_mode: host`, so the name `backend`
does not resolve from another container. Either run tusd with `network_mode: host` too and point
the hook at `http://127.0.0.1:8000`, or move the backend to a normal Compose network.

### 2) Django

The webhook already exists: `POST /api/upload/tusd-hook/` (`TusdWebhookView` in
`videos/views.py`).

- **pre-create** checks the forwarded JWT, the file extension and the size. A `4xx` answer makes
  tusd **reject** the upload before any byte is stored.
- **post-finish** runs once the file is on disk and creates the `VideoUpload` row with status
  `pending_processing`.

Keep the webhook reachable from the internal network only. If you configure tusd to send the
`X-Tusd-Hook-Secret` header, set the same value in `TUSD_WEBHOOK_SECRET`. The JWT is checked
either way.

### 3) Point the frontend at tusd

Change only the endpoint in `components/VideoUploader.tsx`:

```ts
endpoint: "https://asilbek.me/files/"   // tusd, instead of /api/upload/tus/
```

Chunk size, resuming and the JWT header stay the same.

---

## Security (both options)

- **Auth:** `is_staff` admins only, with `Authorization: Bearer <token>` on every request.
- **Extension:** only `.mp4`, `.mov` and `.mkv` (`VIDEO_UPLOAD_ALLOWED_EXTENSIONS`).
- **Size:** 6 GB limit (`VIDEO_UPLOAD_MAX_SIZE`), enforced on the server from `Upload-Length`.
- **Ownership (option B):** an upload belongs to the admin who started it; anyone else gets `403`.

---

## Quick check with curl

```bash
# 1) Get a token
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/token/ \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"<password>"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["access"])')

# 2) Create an upload (Upload-Metadata is base64: filename=test.mp4)
curl -si -X POST http://localhost:8000/api/upload/tus/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Upload-Length: 11" \
  -H "Upload-Metadata: filename $(printf test.mp4 | base64)" | grep -i location

# 3) Uppy sends the PATCH and HEAD requests automatically
```

Or open `/admin/upload` in the browser and try a real file.

## After the upload

The file is at `media/videos/original/<upload_id>.<ext>` and appears in Django admin under
**Videos → Video uploads**. To publish it right away, select it and run the action *"Create a
Lecture from the uploaded file"*. Converting to HLS is stage 2.
