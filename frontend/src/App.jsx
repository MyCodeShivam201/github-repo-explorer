import React, { useState, useEffect, useCallback } from "react";
import SearchBar from "./components/SearchBar";
import UserProfile from "./components/UserProfile";
import RepoList from "./components/RepoList";
import LanguageChart from "./components/LanguageChart";
import { ProfileSkeleton, RepoListSkeleton } from "./components/SkeletonLoader";
import { fetchUser, fetchRepos } from "./api";
import { useDebounce } from "./useDebounce";

// ── Spinner ───────────────────────────────────────────────────────
function Spinner() {
  return (
    <div style={{
      width: 20, height: 20,
      border: "2.5px solid var(--border-2)",
      borderTopColor: "var(--accent)",
      borderRadius: "50%",
      animation: "spin 0.7s linear infinite",
      display: "inline-block",
    }} />
  );
}

// ── Error Banner ──────────────────────────────────────────────────
function ErrorBanner({ message }) {
  return (
    <div className="fade-up" style={{
      background: "rgba(248,113,113,0.08)",
      border: "1.5px solid rgba(248,113,113,0.3)",
      borderRadius: "var(--radius)",
      padding: "14px 18px",
      color: "var(--red)",
      fontFamily: "var(--font-mono)",
      fontSize: 13,
      display: "flex",
      alignItems: "center",
      gap: 10,
    }}>
      <span style={{ fontSize: 18 }}>⚠</span>
      {message}
    </div>
  );
}

// ── Hero ──────────────────────────────────────────────────────────
function Hero() {
  return (
    <div style={{ textAlign: "center", padding: "60px 0 40px" }}>
      <div className="fade-up" style={{
        display: "inline-block",
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        color: "var(--accent)",
        textTransform: "uppercase",
        letterSpacing: "0.15em",
        background: "rgba(110,231,183,0.08)",
        border: "1px solid rgba(110,231,183,0.2)",
        borderRadius: 99,
        padding: "4px 14px",
        marginBottom: 18,
      }}>
        GitHub Explorer
      </div>
      <h1 className="fade-up fade-up-delay-1" style={{
        fontSize: "clamp(32px, 6vw, 56px)",
        fontWeight: 800,
        lineHeight: 1.1,
        letterSpacing: "-0.02em",
        marginBottom: 16,
      }}>
        Explore any GitHub<br />
        <span style={{ color: "var(--accent)" }}>profile & repos</span>
      </h1>
      <p className="fade-up fade-up-delay-2" style={{
        color: "var(--text-2)",
        fontSize: 16,
        maxWidth: 460,
        margin: "0 auto 36px",
      }}>
        Powered by a Node.js proxy with server-side caching.
        Type a username and discover.
      </p>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────
export default function App() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Data state
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // Loading state
  const [loadingUser, setLoadingUser] = useState(false);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Error
  const [error, setError] = useState(null);

  async function search(username) {
    if (!username?.trim()) return;
    setError(null);
    setUser(null);
    setRepos([]);
    setPage(1);
    setHasMore(false);
    setLoadingUser(true);
    setLoadingRepos(true);

    try {
      const [userData, repoData] = await Promise.all([
        fetchUser(username),
        fetchRepos(username, 1, 30),
      ]);
      setUser(userData);
      setRepos(repoData.repos);
      setHasMore(repoData.repos.length === 30 && userData.public_repos > 30);
      setPage(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingUser(false);
      setLoadingRepos(false);
    }
  }

  async function loadMore() {
    if (!user || loadingMore) return;
    setLoadingMore(true);
    try {
      const data = await fetchRepos(user.login, page, 30);
      setRepos(prev => [...prev, ...data.repos]);
      setHasMore(data.repos.length === 30);
      setPage(p => p + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  const searched = user || loadingUser || error;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Subtle bg grid */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        opacity: 0.35,
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 980, margin: "0 auto", padding: "0 20px 80px" }}>
        <Hero />

        {/* Search bar */}
        <div className="fade-up fade-up-delay-3" style={{ marginBottom: 32 }}>
          <SearchBar onSearch={search} loading={loadingUser || loadingRepos} />
        </div>

        {/* Error */}
        {error && <ErrorBanner message={error} />}

        {/* Profile skeleton or actual profile */}
        {loadingUser && <div style={{ marginBottom: 24 }}><ProfileSkeleton /></div>}
        {!loadingUser && user && (
          <div style={{ marginBottom: 24 }}>
            <UserProfile user={user} />
          </div>
        )}

        {/* Language chart */}
        {!loadingRepos && repos.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <LanguageChart repos={repos} />
          </div>
        )}

        {/* Repos skeleton or actual repos */}
        {loadingRepos && <RepoListSkeleton count={6} />}
        {!loadingRepos && repos.length > 0 && (
          <RepoList
            repos={repos}
            onLoadMore={loadMore}
            hasMore={hasMore}
            loadingMore={loadingMore}
          />
        )}
      </div>
    </div>
  );
}
