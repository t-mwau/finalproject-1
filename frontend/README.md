# SomaRise frontend

The React/Vite student app reads learner accounts, lessons, exercises, assessments, and progress from the Django API. It does not include lesson fixtures or save learning progress in browser storage. Sign-in uses Django's session cookie.

## Run locally

Start the backend first:

```sh
cd backend
./venv/bin/python manage.py migrate
./venv/bin/python manage.py runserver 127.0.0.1:8000
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

The development API URL defaults to `http://127.0.0.1:8000/api`. To change it, copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL`.

Create a student account from the app. A teacher or administrator can publish lessons and assessments through Django admin at `/admin/`. See [the backend setup guide](../backend/README.md) for the authoring workflow.

## Build for hosting

Set `VITE_API_BASE_URL` to the HTTPS API URL before `npm run build`. Production builds intentionally do not fall back to localhost. `VITE_BASE_PATH` defaults to `/`; set it to `/<repository-name>/` for a GitHub Pages project site. GitHub Pages only serves the static frontend; Django and a persistent database must be hosted separately. The session-cookie authentication works best when frontend and API use the same site.
