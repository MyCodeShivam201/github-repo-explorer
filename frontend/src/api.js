const BASE = "/api";

async function apiFetch(path) {
  const res = await fetch(`${BASE}${path}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export async function fetchUser(username) {
  return apiFetch(`/user/${encodeURIComponent(username)}`);
}

export async function fetchRepos(username, page = 1, perPage = 30) {
  return apiFetch(`/user/${encodeURIComponent(username)}/repos?page=${page}&per_page=${perPage}`);
}
