import React, { useState, useRef, useEffect } from "react";

const s = {
  wrap: {
    position: "relative",
    width: "100%",
    maxWidth: 640,
    margin: "0 auto",
  },
  row: {
    display: "flex",
    gap: 10,
    alignItems: "center",
  },
  inputWrap: {
    position: "relative",
    flex: 1,
  },
  icon: {
    position: "absolute",
    left: 16,
    top: "50%",
    transform: "translateY(-50%)",
    color: "var(--text-3)",
    fontSize: 18,
    pointerEvents: "none",
    fontFamily: "var(--font-mono)",
  },
  input: {
    width: "100%",
    background: "var(--bg-2)",
    border: "1.5px solid var(--border-2)",
    borderRadius: "var(--radius)",
    color: "var(--text)",
    fontFamily: "var(--font-mono)",
    fontSize: 14,
    padding: "13px 16px 13px 44px",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
  },
  btn: {
    background: "var(--accent)",
    color: "#0a0c10",
    border: "none",
    borderRadius: "var(--radius)",
    fontFamily: "var(--font-sans)",
    fontWeight: 700,
    fontSize: 14,
    padding: "13px 22px",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "opacity 0.15s, transform 0.1s",
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 6px)",
    left: 0,
    right: 0,
    background: "var(--bg-2)",
    border: "1.5px solid var(--border-2)",
    borderRadius: "var(--radius)",
    zIndex: 99,
    overflow: "hidden",
    boxShadow: "var(--shadow)",
  },
  dropHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 14px",
    borderBottom: "1px solid var(--border)",
    fontSize: 11,
    color: "var(--text-3)",
    fontFamily: "var(--font-mono)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  clearAll: {
    background: "none",
    border: "none",
    color: "var(--red)",
    cursor: "pointer",
    fontSize: 11,
    fontFamily: "var(--font-mono)",
  },
  dropItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 14px",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "var(--font-mono)",
    color: "var(--text-2)",
    borderBottom: "1px solid var(--border)",
    transition: "background 0.1s",
  },
  removeBtn: {
    background: "none",
    border: "none",
    color: "var(--text-3)",
    cursor: "pointer",
    fontSize: 16,
    lineHeight: 1,
    padding: "0 4px",
  },
};

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [recents, setRecents] = useState(() => {
    try { return JSON.parse(localStorage.getItem("gh_recents") || "[]"); }
    catch { return []; }
  });
  const inputRef = useRef();
  const wrapRef = useRef();

  // Close on outside click
  useEffect(() => {
    function handle(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setShowDropdown(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  function saveRecent(username) {
    const updated = [username, ...recents.filter(r => r !== username)].slice(0, 8);
    setRecents(updated);
    localStorage.setItem("gh_recents", JSON.stringify(updated));
  }

  function handleSubmit(e) {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    saveRecent(trimmed);
    setShowDropdown(false);
    onSearch(trimmed);
  }

  function pickRecent(username) {
    setValue(username);
    setShowDropdown(false);
    saveRecent(username);
    onSearch(username);
  }

  function removeRecent(e, username) {
    e.stopPropagation();
    const updated = recents.filter(r => r !== username);
    setRecents(updated);
    localStorage.setItem("gh_recents", JSON.stringify(updated));
  }

  function clearAll() {
    setRecents([]);
    localStorage.removeItem("gh_recents");
  }

  const filteredRecents = value.trim()
    ? recents.filter(r => r.toLowerCase().includes(value.toLowerCase()))
    : recents;

  const showDrop = showDropdown && filteredRecents.length > 0;

  return (
    <div style={s.wrap} ref={wrapRef}>
      <form onSubmit={handleSubmit} style={{ position: "relative" }}>
        <div style={s.row}>
          <div style={s.inputWrap}>
            <span style={s.icon}>@</span>
            <input
              ref={inputRef}
              style={{
                ...s.input,
                borderColor: showDrop ? "var(--accent)" : undefined,
                boxShadow: showDrop ? "0 0 0 3px rgba(110,231,183,0.1)" : undefined,
              }}
              value={value}
              placeholder="Enter a GitHub username…"
              onChange={e => {
                setValue(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          <button
            style={{
              ...s.btn,
              opacity: loading ? 0.6 : 1,
              transform: loading ? "scale(0.97)" : "scale(1)",
            }}
            disabled={loading || !value.trim()}
            type="submit"
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </div>

        {showDrop && (
          <div style={s.dropdown}>
            <div style={s.dropHeader}>
              <span>Recent Searches</span>
              <button style={s.clearAll} type="button" onClick={clearAll}>Clear all</button>
            </div>
            {filteredRecents.map(r => (
              <div
                key={r}
                style={s.dropItem}
                onClick={() => pickRecent(r)}
                onMouseEnter={e => e.currentTarget.style.background = "var(--bg-3)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <span>@{r}</span>
                <button
                  type="button"
                  style={s.removeBtn}
                  onClick={ev => removeRecent(ev, r)}
                  title="Remove"
                >×</button>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
