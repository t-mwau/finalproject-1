# SomaRise

SomaRise is a student reading and revision app built with React and Django REST Framework. Lesson content, questions, learner accounts, and progress come from the backend; the frontend contains no lesson fixtures or progress storage.

## Local development

Start the backend:

```sh
cd backend
python3 -m venv venv
./venv/bin/python -m pip install -r requirements.txt
./venv/bin/python manage.py migrate
./venv/bin/python manage.py runserver 127.0.0.1:8000
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Register a student in the app. Create an admin with `python manage.py createsuperuser`, then publish lessons and assessments at `/admin/`. The database is intentionally not seeded with invented learner or lesson records.

## Validation

```sh
cd backend
./venv/bin/python manage.py test
```

```sh
cd frontend
npm ci
npm run build
```

GitHub Actions runs the backend tests and frontend build on pushes and pull requests. GitHub Pages can host only the static frontend; host Django and a persistent database separately. See [backend hosting notes](./backend/README.md) and [frontend hosting notes](./frontend/README.md) before deploying.
