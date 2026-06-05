import React, { useState, useMemo } from "react";
import RepoCard from "./RepoCard";

const SORT_OPTIONS = [
  { value: "stars", label: "⭐ Stars" },
  { value: "name",  label: "🔤 Name" },
  { value: "updated", label: "🕒 Updated" },
];

function sortRepos(repos, sort) {
  return [...repos].sort((a, b) => {
    if (sort === "stars")   return b.stargazers_count - a.stargazers_count;
    if (sort === "name")    return a.name.localeCompare(b.name);
    if (sort === "updated") return new Date(b.updated_at) - new Date(a.updated_at);
    return 0;
  });
}

export default function RepoList({ repos, onLoadMore, hasMore, loadingMore }) {
  const [sort, setSort] = useState("stars");

  const sorted = useMemo(() => sortRepos(repos, sort), [repos, sort]);

  return (
    <div>
      {/* Controls */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
        flexWrap: "wrap",
        gap: 10,
      }}>
        <h3 style={{ fontSize: 14, fontFamily: "var(--font-mono)", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          {repos.length} Repositories
        </h3>
        <div style={{ display: "flex", gap: 6 }}>
          {SORT_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setSort(opt.value)}
              style={{
                background: sort === opt.value ? "var(--accent)" : "var(--bg-2)",
                color: sort === opt.value ? "#0a0c10" : "var(--text-2)",
                border: `1.5px solid ${sort === opt.value ? "var(--accent)" : "var(--border-2)"}`,
                borderRadius: "var(--radius)",
                padding: "6px 12px",
                fontSize: 12,
                fontFamily: "var(--font-mono)",
                cursor: "pointer",
                transition: "all 0.15s",
                fontWeight: sort === opt.value ? 700 : 400,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: 14,
      }}>
        {sorted.map(repo => (
          <RepoCard key={repo.id} repo={repo} />
        ))}
      </div>

      {/* Load More */}
      {hasMore && (
        <div style={{ textAlign: "center", marginTop: 28 }}>
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            style={{
              background: "transparent",
              border: "1.5px solid var(--border-2)",
              borderRadius: "var(--radius)",
              color: "var(--text-2)",
              fontFamily: "var(--font-mono)",
              fontSize: 13,
              padding: "10px 28px",
              cursor: loadingMore ? "not-allowed" : "pointer",
              opacity: loadingMore ? 0.6 : 1,
              transition: "border-color 0.15s, color 0.15s",
            }}
            onMouseEnter={e => { if (!loadingMore) { e.target.style.borderColor = "var(--accent)"; e.target.style.color = "var(--accent)"; }}}
            onMouseLeave={e => { e.target.style.borderColor = "var(--border-2)"; e.target.style.color = "var(--text-2)"; }}
          >
            {loadingMore ? "Loading…" : "Load More Repos"}
          </button>
        </div>
      )}
    </div>
  );
}
