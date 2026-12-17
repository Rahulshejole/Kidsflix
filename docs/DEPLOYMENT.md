# Deploy KidsFlix Hub

KidsFlix can run on one Render web service. Express serves the built React site and the movie API from the same HTTPS address. The Windows preview uses this same layout.

## 1. Set up the service

Use the root [Render Blueprint](../render.yaml) or enter the equivalent settings in Render when you are ready to deploy.

| Setting | Value |
| --- | --- |
| Repository root | Repository root, with the Root Directory field empty |
| Runtime | Node on the 24.x release line |
| Build command | `npm ci --include=dev && npm ci --prefix backend --include=dev && npm run build && npm run build --prefix backend` |
| Start command | `npm start --prefix backend` |
| Health check | `/health` |
| Auto-deploy | Off |

## 2. Add environment variables

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `KIDSFLIX_SERVE_FRONTEND` | `1` |
| `FRONTEND_URLS` | Public site origin, such as `https://your-app.onrender.com`. Add a custom origin here if you use one. |
| `TMDB_API_KEY` | Your private TMDB v3 key |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Firebase web app configuration for sign-in |
| `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_KEY` | Only needed for the optional Firebase Admin API. Store the service account as a private, one-line JSON value. |

Leave `VITE_BACKEND_URL` unset when the site and API share an address. Render supplies the server port. Changes to `VITE_*` settings require a new frontend build because Vite includes them at build time. Keep TMDB and Firebase Admin credentials in private server settings.

For split hosting, deploy the frontend with [Vercel settings](../vercel.json), set `VITE_BACKEND_URL` to the backend HTTPS URL ending in `/api`, and set the frontend origin in the backend's `FRONTEND_URLS`.

## 3. Check the live site

- [ ] Open `/health` and confirm it returns `200`.
- [ ] Confirm movie cards load, each age filter responds, and searching for a family movie opens its details.
- [ ] Open or refresh a movie URL directly. Check its trailer, reviews, and watchlist button.
- [ ] Enable Google and Email/Password in Firebase and add the deployed hostname under Authentication → Settings → Authorized domains. Test sign-in and sign-out.
- [ ] Check the same flows on a phone. Confirm that saving a movie survives a reload in the same browser.

[Render Blueprint reference](https://render.com/docs/blueprint-spec) · [Firebase sign-in setup](https://firebase.google.com/docs/auth/web/google-signin)
