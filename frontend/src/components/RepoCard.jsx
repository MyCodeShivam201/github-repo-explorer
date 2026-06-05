import React, { useState } from "react";
import { langColor } from "./LanguageChart";

function timeAgo(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 86400 * 365) return `${Math.floor(diff / (86400 * 30))}mo ago`;
  return `${Math.floor(diff / (86400 * 365))}yr ago`;
}

function Chip({ children, color }) {
  return (
    <span style={{
      fontSize: 11,
      fontFamily: "var(--font-mono)",
      padding: "2px 8px",
      borderRadius: 99,
      background: `${color || "var(--border)"}22`,
      border: `1px solid ${color || "var(--border)"}44`,
      color: color || "var(--text-3)",
      whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

export default function RepoCard({ repo }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        background: "var(--bg-2)",
        border: `1.5px solid ${expanded ? "var(--accent)" : "var(--border)"}`,
        borderRadius: "var(--radius)",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        cursor: "pointer",
        transition: "border-color 0.2s, box-shadow 0.2s, transform 0.15s",
        boxShadow: expanded ? "0 0 0 4px rgba(110,231,183,0.08)" : "none",
        transform: expanded ? "translateY(-1px)" : "none",
        animation: "fadeUp 0.35s both",
      }}
      onClick={() => setExpanded(e => !e)}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <a
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              onClick={e => e.stopPropagation()}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 14,
                fontWeight: 700,
                color: "var(--accent-2)",
                textDecoration: "none",
                wordBreak: "break-all",
              }}
            >
              {repo.name}
            </a>
            {repo.fork && <Chip>fork</Chip>}
            {repo.archived && <Chip color="var(--accent-3)">archived</Chip>}
          </div>

          {repo.description && (
            <p style={{
              fontSize: 13,
              color: "var(--text-2)",
              marginTop: 5,
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: expanded ? "none" : 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}>
              {repo.description}
            </p>
          )}
        </div>

        <span style={{
          color: expanded ? "var(--accent)" : "var(--text-3)",
          fontSize: 18,
          flexShrink: 0,
          transition: "transform 0.2s, color 0.2s",
          transform: expanded ? "rotate(45deg)" : "none",
          lineHeight: 1,
        }}>+</span>
      </div>

      {/* Topics */}
      {repo.topics?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {repo.topics.map(t => (
            <Chip key={t} color="var(--accent-2)">{t}</Chip>
          ))}
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
        {repo.language && (
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-2)" }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: langColor(repo.language), display: "inline-block" }} />
            {repo.language}
          </span>
        )}
        <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-2)" }}>⭐ {repo.stargazers_count.toLocaleString()}</span>
        <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-2)" }}>🍴 {repo.forks_count.toLocaleString()}</span>
        <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-3)", marginLeft: "auto" }}>
          {timeAgo(repo.updated_at)}
        </span>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 14,
          marginTop: 4,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: 10,
        }}>
          {[
            ["🐛 Open Issues", repo.open_issues_count],
            ["🌿 Default Branch", repo.default_branch],
            ["📄 License", repo.license || "None"],
            ["📦 Size", `${(repo.size / 1024).toFixed(1)} MB`],
            ["👁 Visibility", repo.visibility],
            ["📅 Created", new Date(repo.created_at).toLocaleDateString()],
          ].map(([label, val]) => (
            <div key={label} style={{ background: "var(--bg-3)", borderRadius: "var(--radius)", padding: "10px 12px" }}>
              <div style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "var(--font-mono)", marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 13, color: "var(--text)", fontFamily: "var(--font-mono)", fontWeight: 700 }}>{val}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
