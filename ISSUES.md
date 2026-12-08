# BuildLedger issue log

## Google sign-in failed with `redirect_uri_mismatch`

### Issue

Clicking **Continue with Google** reached Google's sign-in page, which blocked the request with **Error 400: redirect_uri_mismatch**. The Google provider was already enabled in Supabase.

### How we found the cause

1. Google's error identified the redirect URI as the rejected part of the request.
2. We checked `SUPABASE_URL` in BuildLedger's local `.env` to identify the Supabase project handling the Google callback.
3. In Google Cloud, we opened the existing **Real Social Web** OAuth client used by Supabase. The screenshot showed entries under **Authorized JavaScript origins** and an empty **Authorized redirect URIs** section. Google's redirect flow requires the callback URL to be registered in the latter section.

### Fix

1. In **Google Cloud → Google Auth Platform → Clients → Real Social Web → Authorized redirect URIs**, add `https://sqcrjgpihmygwxdjqxwl.supabase.co/auth/v1/callback` and save. Google sends the user back to Supabase at this URL.
2. In **Supabase → Authentication → URL Configuration → Redirect URLs**, add `http://127.0.0.1:5173/api/auth/google/callback` for local development when opening BuildLedger at `http://127.0.0.1:5173`. Supabase sends the user back to BuildLedger at this URL. If the browser uses `localhost`, use that exact host in the redirect entry.

### Verification

Start a fresh sign-in from BuildLedger. The expected result is that Google accepts the request and returns the user to the signed-in BuildLedger dashboard. If Google still reports a mismatch, open **error details** and compare the displayed `redirect_uri` with the entry saved in Google Cloud. The diagnosis and configuration fix are documented here. A successful live sign-in has yet to be confirmed.

## Google sign-in returned to Django instead of Vite

### Issue

Google sign-in still failed after the redirect URLs were configured. The browser returned to Django on port `8000` even though sign-in started from Vite on port `5173`.

### How we found the cause

We checked the Django health endpoint directly and through Vite. Both responded successfully. We then sent a sign-in request through Vite and inspected the `redirect_to` parameter in the Supabase authorization URL. It contained `http://127.0.0.1:8000/api/auth/google/callback`. The proxy forwarded Django's host and port, which Django used to construct the callback.

### Fix and verification

We set `changeOrigin: false` on the `/api` proxy in `vite.config.js` to preserve the browser's host and port. A second request through Vite returned `http://localhost:5173/api/auth/google/callback`, the URL configured in Supabase for local Vite development. The live request verified the callback URL. Completing Google sign-in in the browser is still pending verification.
