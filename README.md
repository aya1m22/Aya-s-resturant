# FeastFlow — Local dev & test guide

Quick commands to run the backend and frontend, seed mock data, and run tests.

Backend (Django)

- Activate venv (PowerShell):

```powershell
& c:/Users/Aya/OneDrive/Desktop/projectt/venv/Scripts/Activate.ps1
```

- Run migrations:

```powershell
python backend/manage.py migrate
```

- Seed database with mock data:

```powershell
python backend/manage.py seed_data
```

- Run backend tests:

```powershell
python backend/manage.py test -v2
```

Frontend (Vite + React)

- Install dependencies:

```bash
cd frontend
npm install
```

- Run dev server (mock API enabled by default via `frontend/.env`):

```bash
npm run dev
```

- Run Playwright E2E tests (install browsers first):

```bash
cd frontend
# install Playwright browsers (one-time)
npx playwright install

# run tests
npm run test:e2e
```

Notes
- The frontend ships a small in-memory mock API in `frontend/src/api/mockApi.js`. Toggle mocks with `.env` variables:

  - `VITE_USE_MOCK=true` — routes frontend API calls to the mock API.
  - `VITE_MOCK_AUTO_LOGIN=true` — mock will auto-return a demo profile for `profile/`.

- The backend includes `backend/api/management/commands/seed_data.py` to populate the database with useful test data.

- Playwright tests start the Vite dev server automatically via `playwright.config.ts`. If browser downloads time out, run `npx playwright install` manually and then `npm run test:e2e`.
