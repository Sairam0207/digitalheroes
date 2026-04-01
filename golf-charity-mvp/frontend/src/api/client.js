const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function adminKey() {
  return import.meta.env.VITE_ADMIN_KEY || "dev-admin";
}

export async function apiGet(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, options);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export async function apiGetAdmin(path) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "X-Admin-Key": adminKey() }
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export async function apiPost(path, body, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...options.headers },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export async function apiPostAdmin(path, body) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Admin-Key": adminKey() },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export async function apiPut(path, body) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export async function apiPatch(path, body, admin = false) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(admin ? { "X-Admin-Key": adminKey() } : {})
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}
