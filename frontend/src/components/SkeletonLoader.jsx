import React from "react";

function SkeletonBlock({ w = "100%", h = 14, style = {} }) {
  return (
    <div className="skeleton" style={{ width: w, height: h, borderRadius: 6, ...style }} />
  );
}

export function ProfileSkeleton() {
  return (
    <div style={{
      background: "var(--bg-2)",
      border: "1.5px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      padding: 28,
      display: "flex",
      gap: 28,
      alignItems: "flex-start",
    }}>
      <SkeletonBlock w={100} h={100} style={{ borderRadius: "50%", flexShrink: 0 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        <SkeletonBlock w={180} h={22} />
        <SkeletonBlock w="70%" h={14} />
        <SkeletonBlock w="50%" h={14} />
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          {[80, 80, 80].map((w, i) => (
            <SkeletonBlock key={i} w={w} h={52} style={{ borderRadius: "var(--radius)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function RepoSkeleton() {
  return (
    <div style={{
      background: "var(--bg-2)",
      border: "1.5px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 10,
    }}>
      <SkeletonBlock w={160} h={16} />
      <SkeletonBlock w="80%" h={12} />
      <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
        <SkeletonBlock w={60} h={12} />
        <SkeletonBlock w={50} h={12} />
        <SkeletonBlock w={80} h={12} />
      </div>
    </div>
  );
}

export function RepoListSkeleton({ count = 6 }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
      {Array.from({ length: count }).map((_, i) => (
        <RepoSkeleton key={i} />
      ))}
    </div>
  );
}
