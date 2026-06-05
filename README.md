# GitHub Repo Explorer

A full-stack web app that lets you search any GitHub username and explore their public profile and repositories.

## Architecture

```
browser → React frontend (Vite, port 3000)
               ↓  /api/*
        Node.js proxy (Express, port 5000)
               ↓
        GitHub API  (with 60s in-memory cache)
```

The frontend **never** calls the GitHub API directly — all requests go through the Express backend, which caches responses for 60 seconds.

---

## Quick Start

### 1. Install dependencies

```bash
npm run install:all
# Or manually:
cd backend && npm install
cd ../frontend && npm install
```

### 2. (Optional but recommended) Add a GitHub token

Without a token, GitHub limits you to **60 requests/hour**. With a token, it's **5,000/hour**.

```bash
cp backend/.env.example backend/.env
# Edit backend/.env and add your GITHUB_TOKEN
```

Generate a token at: https://github.com/settings/tokens  
*(No scopes needed — public data only)*

### 3. Run both servers

```bash
# From project root (runs backend + frontend concurrently):
npm run dev

# Or run them separately:
npm run dev:backend   # http://localhost:5000
npm run dev:frontend  # http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## Features

### Must Have ✅
- Search by GitHub username with a polished input + button
- User profile: avatar, name, bio, followers, following, public repos
- Repo list: name, description, language, stars, last updated
- Sort repos by: ⭐ Stars | 🔤 Name | 🕒 Last Updated
- Clear error for non-existent usernames
- Handles rate limit errors (shows reset time) and network errors

### Should Have ✅
- 60-second server-side in-memory cache (see `backend/server.js`)
- Skeleton loading states for profile and repo cards
- Paginated "Load More" (GitHub returns 30/page by default)
- Click any repo card to expand: open issues, default branch, license, size, visibility

### Bonus ✅
- Recently searched usernames persist in `localStorage`
- Language distribution bar chart across all loaded repos
- Debounced dropdown for recent searches

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/user/:username` | GitHub user profile (cached 60s) |
| GET | `/api/user/:username/repos?page=1&per_page=30` | Paginated repos (cached 60s) |
| GET | `/api/health` | Server health + cache size |

---

## Project Structure

```
github-explorer/
├── package.json           ← root scripts (concurrently)
├── README.md
├── backend/
│   ├── package.json
│   ├── server.js          ← Express proxy + in-memory cache
│   └── .env.example
└── frontend/
    ├── package.json
    ├── vite.config.js     ← proxies /api → localhost:5000
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx        ← root component, data fetching
        ├── api.js         ← fetch helpers
        ├── useDebounce.js
        ├── index.css
        └── components/
            ├── SearchBar.jsx      ← search + recent searches dropdown
            ├── UserProfile.jsx    ← avatar, stats, meta
            ├── RepoList.jsx       ← sort controls + grid
            ├── RepoCard.jsx       ← expandable repo card
            ├── SkeletonLoader.jsx ← profile + repo skeletons
            └── LanguageChart.jsx  ← language bar + legend
```
