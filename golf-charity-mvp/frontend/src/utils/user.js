export function getUserId() {
  try {
    const raw = localStorage.getItem("demo-auth-user");
    if (raw) {
      const j = JSON.parse(raw);
      return j.email || j.name || "demo-user";
    }
  } catch {
    /* ignore */
  }
  return "demo-user";
}
