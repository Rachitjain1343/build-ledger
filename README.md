# BuildLedger

React dashboard with a Django API, Supabase Auth, and Supabase Postgres for project data. The Django API sends database requests with the signed-in user's token. Supabase row level security enforces project roles.

## Set up Supabase

1. In the Supabase SQL editor for your project, run [supabase/schema.sql](supabase/schema.sql). This creates the project, member, expense, and payment tables plus their row policies.
2. Copy `.env.example` to `.env` in the project root and set `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Use the project URL ending in `.supabase.co`, without `/rest/v1/`.
3. In Supabase Auth settings, configure the site URL and email confirmation behavior for your environment. When confirmation is enabled, users must confirm their email before logging in.

Only the anon/public key is needed. Never put a service role key in frontend code or Git. The provided `.env` is ignored by Git.

## Enable Google sign-in

1. In Google Cloud, create a Web application OAuth client. Under **Authorized redirect URIs**, add the callback shown in the Supabase Google provider settings, usually https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback. If your Google consent screen is in testing mode, add the accounts you will use to test.
2. In Supabase under **Authentication > Sign In / Providers > Google**, enable Google and enter the OAuth client ID and secret from Google Cloud.
3. Under **Authentication > URL Configuration**, add the app callback to **Redirect URLs**. For the Vite development URL, use http://127.0.0.1:5173/api/auth/google/callback. If you use localhost, Django directly, or a deployed domain, add the callback with the exact origin you open in your browser.

See the [Supabase Google sign-in guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) for the provider setup.

## Run locally

From the project root, use two terminals:

```powershell
python -m pip install -r backend/requirements.txt
python backend/manage.py runserver 127.0.0.1:5000
```

```powershell
npm install
npm.cmd run dev
```

Open `http://127.0.0.1:5173/`. The frontend proxies `/api` to Django. On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`.

For a single local server, build the frontend with `npm.cmd run build` and open `http://127.0.0.1:5000/` while Django runs.

## Run with Docker

With Docker Desktop running, keep the Supabase settings in the project-root `.env` and run:

```powershell
docker compose up --build
```

Open `http://localhost:8080/`. Docker builds the React frontend and serves it with the Django API through Gunicorn. Supabase provides authentication and project data, and the Docker volume stores Django sessions across container recreation.

For Google sign-in, add `http://localhost:8080/api/auth/google/callback` under **Supabase > Authentication > URL Configuration > Redirect URLs**. Use the same host in the browser and the redirect entry. The Google Cloud OAuth client uses the Supabase project callback.

The Compose port is bound to loopback for local use. To change it, set `BUILDLEDGER_PORT` in `.env` and use the new port in the browser and the Supabase redirect URL.

## Project roles

| Role | Permissions |
| --- | --- |
| Owner | Read and update the project, budget, and expenses; manage team access |
| Manager | Read and update the project, budget, and expenses |
| Viewer | Read project data only |

The owner can add a teammate by email in **Team & Roles** once that teammate has registered and confirmed the email. Access is tied to the Supabase user ID. Use **Budget vs Actual → Manage budget** to edit project details and **Costs & Expenses** to add or edit expenses. Payment schedules are currently read-only. **Export PDF Report** opens the browser print dialog.

New accounts start with no projects. Accounts and project records from the previous local SQLite implementation are not automatically migrated to Supabase. Project data and account identities live in Supabase; Django stores login sessions as files in the ignored `backend/.sessions/` directory.

## Checks

```powershell
python backend/manage.py test ledger
python backend/manage.py check
npm.cmd run lint
npm.cmd run build
```
