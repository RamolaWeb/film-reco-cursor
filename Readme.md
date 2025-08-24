# Movie Recommendation App

This project contains a simple Node.js server with a React front end.
Users can search for movies via the TMDB API, save watched films to a MySQL database, and fetch AI-generated recommendations.

## Server

The server (`server/`) exposes REST endpoints:

- `GET /api/search?q=query` – search TMDB for movies.
- `POST /api/watched` – add a movie to the watched list.
- `GET /api/watched` – list watched movies.
- `GET /api/recommendations` – fetch recommendations from OpenAI based on all watched movies.

### Environment

Copy `server/.env.example` to `server/.env` and fill in database credentials along with your TMDB and OpenAI API keys.
Optionally set `OPENAI_MODEL` (defaults to `gpt-5`) to choose which OpenAI model generates recommendations.

### Run

```
cd server
npm start
```

## Client

A minimal React front end is provided in `client/`. Open `client/public/index.html` in a browser while the server is running.

## Database Schema

Tables are created automatically on server start:

- `watched(id, tmdb_id, title, poster_path)`
- `recommendations(id, tmdb_id, title, poster_path)`
