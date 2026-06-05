require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 5000;

// ── In-memory cache ──────────────────────────────────────────────────────────
const cache = new Map(); // key → { data, timestamp }
const CACHE_TTL = 60 * 1000; // 60 seconds

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key, data) {
  cache.set(key, { data, timestamp: Date.now() });
}

// ── GitHub API helper ────────────────────────────────────────────────────────
const GITHUB_API = "https://api.github.com";

function githubHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function githubFetch(url) {
  const res = await fetch(url, { headers: githubHeaders() });

  if (res.status === 403) {
    const rateLimitReset = res.headers.get("x-ratelimit-reset");
    const resetTime = rateLimitReset
      ? new Date(Number(rateLimitReset) * 1000).toLocaleTimeString()
      : "unknown";
    throw { status: 403, message: `GitHub rate limit exceeded. Resets at ${resetTime}.` };
  }

  if (res.status === 404) {
    throw { status: 404, message: "GitHub user not found." };
  }

  if (!res.ok) {
    throw { status: res.status, message: `GitHub API error: ${res.statusText}` };
  }

  return res.json();
}

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────────────────────

/**
 * GET /api/user/:username
 * Returns GitHub user profile (cached 60s)
 */
app.get("/api/user/:username", async (req, res) => {
  const { username } = req.params;
  const cacheKey = `user:${username.toLowerCase()}`;

  const cached = getCached(cacheKey);
  if (cached) {
    return res.json({ ...cached, _cached: true });
  }

  try {
    const data = await githubFetch(`${GITHUB_API}/users/${username}`);
    const profile = {
      login: data.login,
      name: data.name,
      bio: data.bio,
      avatar_url: data.avatar_url,
      html_url: data.html_url,
      location: data.location,
      company: data.company,
      blog: data.blog,
      twitter_username: data.twitter_username,
      followers: data.followers,
      following: data.following,
      public_repos: data.public_repos,
      created_at: data.created_at,
    };
    setCache(cacheKey, profile);
    res.json({ ...profile, _cached: false });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "Internal server error" });
  }
});

/**
 * GET /api/user/:username/repos?page=1&per_page=30
 * Returns paginated list of public repos (cached 60s per page)
 */
app.get("/api/user/:username/repos", async (req, res) => {
  const { username } = req.params;
  const page = parseInt(req.query.page) || 1;
  const per_page = Math.min(parseInt(req.query.per_page) || 30, 100);
  const cacheKey = `repos:${username.toLowerCase()}:${page}:${per_page}`;

  const cached = getCached(cacheKey);
  if (cached) {
    return res.json({ ...cached, _cached: true });
  }

  try {
    const data = await githubFetch(
      `${GITHUB_API}/users/${username}/repos?type=public&per_page=${per_page}&page=${page}`
    );

    const repos = data.map((r) => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      html_url: r.html_url,
      language: r.language,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      open_issues_count: r.open_issues_count,
      default_branch: r.default_branch,
      topics: r.topics || [],
      updated_at: r.updated_at,
      pushed_at: r.pushed_at,
      created_at: r.created_at,
      fork: r.fork,
      archived: r.archived,
      license: r.license ? r.license.spdx_id : null,
      visibility: r.visibility,
      size: r.size,
    }));

    const result = { repos, page, per_page, count: repos.length };
    setCache(cacheKey, result);
    res.json({ ...result, _cached: false });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || "Internal server error" });
  }
});

/**
 * GET /api/health
 * Simple health check
 */
app.get("/api/health", (_, res) => {
  res.json({ status: "ok", cacheSize: cache.size });
});

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  GitHub Explorer backend running on http://localhost:${PORT}`);
  console.log(`   GitHub Token: ${process.env.GITHUB_TOKEN ? "✓ set" : "✗ not set (rate limited to 60 req/hr)"}`);
});
