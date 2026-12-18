# 🎬 KidsFlix Hub

**[▶ Open the live KidsFlix website](https://kidsflix-hub.onrender.com/)**

![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Authentication-DD2C00?logo=firebase&logoColor=white)
![TMDB](https://img.shields.io/badge/TMDB-Movie%20Data-01B4E4)

**Find a family movie for your next movie night.** KidsFlix Hub brings movie search, trailers, reviews, and a personal watchlist into one place. Built by [Rahul Shejole](https://github.com/Rahulshejole) as an MCA semester project.

## ✨ Key Features

| Feature | What you can do |
| --- | --- |
| 🍿 Movie discovery | Browse family movie suggestions using the 5+, 7+, and 13+ filters and see a featured Hindi-language pick when available. |
| 🔎 Live search | Find family titles as you type and open a movie's details page. |
| 🎞️ Movie details | See the release date, runtime, TMDB rating, reviews, and an available YouTube trailer. |
| ⭐ Watchlist | Save and remove movies. Your list stays in the same browser after a refresh. |
| 🔐 Sign-in | Use Google or email and password when the Firebase project is configured. |

Age filters group movie suggestions. Check a film's local rating and content before watching.

## 🛠️ Tech Stack

| Part | Tools |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express, in-memory caching |
| Movie data | TMDB API through the Express backend |
| Authentication | Firebase Authentication, with optional Firebase Admin endpoints |
| Watchlist | Browser local storage |

## 📁 Project Structure

```text
src/                 React pages, components, and API clients
backend/src/         Express routes and movie services
docs/                Setup, deployment, and academic documentation
start-kidsflix.cmd   Windows launcher for the local preview
render.yaml          Configuration for a single hosted web service
```

## 🚀 Run Locally

1. Install Node.js 24 and run these commands from the project folder.

   ```bash
   npm ci
   npm ci --prefix backend
   ```

2. Copy `backend/.env.example` to `backend/.env` and set `TMDB_API_KEY` to your own TMDB v3 key. For sign-in, copy `.env.example` to `.env` and fill in your Firebase web app settings. See the [Setup Guide](docs/SETUP_GUIDE.md).

3. On Windows, open `start-kidsflix.cmd` and go to [http://127.0.0.1:4174/](http://127.0.0.1:4174/). To run the same preview from another shell, build both parts and start Express in preview mode.

   ```bash
   npm run build
   npm run build --prefix backend
   cd backend
   KIDSFLIX_LOCAL_PREVIEW=1 PORT=4174 npm start
   ```

## 🌐 Deploy Later

The [Deployment Guide](docs/DEPLOYMENT.md) uses one HTTPS site for the frontend and API. Add the TMDB key to the host's private environment settings and authorize the site domain in Firebase before testing sign-in. The GitHub repository contains the source code and deployment configuration.

## 🔗 Credits

Movie data is provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.

[GitHub](https://github.com/Rahulshejole) · [Portfolio](https://rahulshejole.github.io/Rahul-Shejole-Portfolio/)
