import React from "react";

function Stat({ label, value }) {
  return (
    <div style={{
      textAlign: "center",
      padding: "12px 20px",
      background: "var(--bg)",
      borderRadius: "var(--radius)",
      border: "1px solid var(--border)",
      minWidth: 80,
    }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: "var(--accent)", fontFamily: "var(--font-mono)" }}>
        {value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
      </div>
      <div style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginTop: 2 }}>
        {label}
      </div>
    </div>
  );
}

function MetaItem({ icon, text, href }) {
  if (!text) return null;
  const inner = (
    <span style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-2)", fontSize: 13 }}>
      <span>{icon}</span>
      <span style={{ fontFamily: "var(--font-mono)" }}>{text}</span>
    </span>
  );
  if (href) return <a href={href} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>{inner}</a>;
  return inner;
}

export default function UserProfile({ user }) {
  const joined = new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const blog = user.blog
    ? (user.blog.startsWith("http") ? user.blog : `https://${user.blog}`)
    : null;

  return (
    <div className="fade-up" style={{
      background: "var(--bg-2)",
      border: "1.5px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      padding: 28,
      display: "flex",
      gap: 28,
      alignItems: "flex-start",
      flexWrap: "wrap",
    }}>
      {/* Avatar */}
      <a href={user.html_url} target="_blank" rel="noreferrer" style={{ flexShrink: 0 }}>
        <img
          src={user.avatar_url}
          alt={user.login}
          style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            border: "3px solid var(--accent)",
            objectFit: "cover",
            display: "block",
            boxShadow: "0 0 0 6px rgba(110,231,183,0.08)",
          }}
        />
      </a>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "var(--text)" }}>
            {user.name || user.login}
          </h2>
          <a
            href={user.html_url}
            target="_blank"
            rel="noreferrer"
            style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--accent)", textDecoration: "none" }}
          >
            @{user.login}
          </a>
          {user._cached && (
            <span style={{
              fontSize: 10,
              fontFamily: "var(--font-mono)",
              color: "var(--accent-3)",
              background: "rgba(245,158,11,0.12)",
              border: "1px solid rgba(245,158,11,0.25)",
              borderRadius: 4,
              padding: "2px 7px",
            }}>cached</span>
          )}
        </div>

        {user.bio && (
          <p style={{ margin: "8px 0 14px", color: "var(--text-2)", fontSize: 14, maxWidth: 520 }}>
            {user.bio}
          </p>
        )}

        {/* Meta row */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 20px", marginBottom: 18 }}>
          <MetaItem icon="📍" text={user.location} />
          <MetaItem icon="🏢" text={user.company} />
          <MetaItem icon="🔗" text={blog ? new URL(blog).hostname : null} href={blog} />
          <MetaItem icon="🐦" text={user.twitter_username ? `@${user.twitter_username}` : null}
            href={user.twitter_username ? `https://twitter.com/${user.twitter_username}` : null} />
          <MetaItem icon="📅" text={`Joined ${joined}`} />
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Stat label="Followers" value={user.followers} />
          <Stat label="Following" value={user.following} />
          <Stat label="Repos" value={user.public_repos} />
        </div>
      </div>
    </div>
  );
}
