# SomaRise backend

The Django API stores student accounts, grade-level profiles, published lesson content, reading support, assessments, and saved assessment progress. Local development uses SQLite; hosted deployments can use a PostgreSQL `DATABASE_URL`.

## Start the API

```sh
cd backend
./venv/bin/python manage.py migrate
./venv/bin/python manage.py createsuperuser
./venv/bin/python manage.py runserver 127.0.0.1:8000
```

Use the React app at `http://127.0.0.1:5173` to register a student. Registration creates the user and learner profile. The admin account is for authoring content, not for student learning.

## Add real learning content

1. Sign in to `/admin/`.
2. Create a **Learning lesson** with its subject, title, summary, reading body, grade, and duration. Keep **Is published** off until it is ready for learners.
3. Optionally add a **Reading exercise** for the lesson with a vocabulary word, definition, example, and focus tips.
4. Create an **Assessment** for the lesson. Add its questions, open each question, and add answer choices. Mark the correct choice before publishing the lesson.
5. Publish the lesson. Students in the matching grade will now see it in the app.

There are no starter fixtures: an empty lesson list means no lesson has been published for that learner's grade yet.

## API

- `GET /api/csrf/` — initialize the CSRF cookie for browser requests
- `POST /api/register/`, `POST /api/login/`, `POST /api/logout/`
- `GET /api/me/` — current session and learner profile
- `GET /api/learning-content/` and `GET /api/learning-content/<id>/`
- `GET /api/progress/`
- `POST /api/progress/attempts/` — submit and server-grade an assessment attempt

The browser uses credentialed session cookies. For a different frontend origin, configure `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`. Configure `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, and `DJANGO_ALLOWED_HOSTS` before exposing the service outside local development.

## Tests

```sh
cd backend
./venv/bin/python manage.py test
```

## Host the API

The project is configured for a production WSGI server and static admin assets. In the hosting provider, configure:

- `DJANGO_SECRET_KEY`: a newly generated, private secret
- `DJANGO_DEBUG=false`
- `DJANGO_ALLOWED_HOSTS`: the API hostname
- `DATABASE_URL`: a persistent PostgreSQL URL (use the provider's SSL option)
- `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`: the exact frontend origin(s)
- `DJANGO_SECURE_PROXY_SSL_HEADER=true` only when the trusted HTTPS proxy sets `X-Forwarded-Proto`
- `DJANGO_SESSION_COOKIE_SAMESITE` and `DJANGO_CSRF_COOKIE_SAMESITE`: keep `Lax` for same-site subdomains; use `None` only for cross-site HTTPS cookies
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS`, and `EMAIL_USE_SSL` for the production SMTP mailer

Generate a secret with `python -c 'from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())'`. Run `python manage.py migrate`, `python manage.py collectstatic --noinput`, then start `gunicorn config.wsgi:application` from this directory. The hosting provider must terminate HTTPS. HSTS is enabled for production settings. `check --deploy` will warn about HSTS subdomains and preload unless explicitly enabled; do so only after confirming every affected hostname is HTTPS-only and the domain is ready for preload submission.

The frontend and API work best on the same site, such as `app.example.com` and `api.example.com`. If they are on different sites, configure `DJANGO_SESSION_COOKIE_SAMESITE=None` and `DJANGO_CSRF_COOKIE_SAMESITE=None` with secure cookies; browser third-party-cookie restrictions can still prevent session authentication.
