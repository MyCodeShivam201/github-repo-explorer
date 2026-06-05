import React from "react";

// GitHub language colors (subset)
const LANG_COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python:     "#3572A5",
  Java:       "#b07219",
  Rust:       "#dea584",
  Go:         "#00ADD8",
  "C++":      "#f34b7d",
  C:          "#555555",
  "C#":       "#178600",
  Ruby:       "#701516",
  PHP:        "#4F5D95",
  Swift:      "#F05138",
  Kotlin:     "#A97BFF",
  Dart:       "#00B4AB",
  Shell:      "#89e051",
  HTML:       "#e34c26",
  CSS:        "#563d7c",
  Vue:        "#41b883",
  Scala:      "#c22d40",
  R:          "#198CE7",
  Elixir:     "#6e4a7e",
  Haskell:    "#5e5086",
};

function langColor(lang) {
  return LANG_COLORS[lang] || "#64748b";
}

export { langColor };

export default function LanguageChart({ repos }) {
  // Tally up bytes (use count since we don't have bytes, just count by repos)
  const counts = {};
  repos.forEach(r => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total === 0) return null;

  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <div style={{
      background: "var(--bg-2)",
      border: "1.5px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      padding: "20px 24px",
    }}>
      <h3 style={{ fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 16 }}>
        Language Distribution
      </h3>

      {/* Bar strip */}
      <div style={{ display: "flex", height: 8, borderRadius: 99, overflow: "hidden", marginBottom: 18, gap: 2 }}>
        {sorted.map(([lang, count]) => (
          <div
            key={lang}
            title={`${lang}: ${Math.round((count / total) * 100)}%`}
            style={{
              flex: count,
              background: langColor(lang),
              transition: "flex 0.4s ease",
            }}
          />
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px" }}>
        {sorted.map(([lang, count]) => (
          <div key={lang} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: langColor(lang), flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-2)" }}>
              {lang}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-3)", fontFamily: "var(--font-mono)" }}>
              {Math.round((count / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
