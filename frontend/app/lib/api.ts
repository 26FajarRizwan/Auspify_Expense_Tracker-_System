export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type User = { id: string; email: string; full_name?: string };

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("finledge_token");
}

function getStoredUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("finledge_user");
  return raw ? JSON.parse(raw) : null;
}

function saveSession(token: string, user: User) {
  localStorage.setItem("finledge_token", token);
  localStorage.setItem("finledge_user", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("finledge_token");
  localStorage.removeItem("finledge_user");
}

async function signup(email: string, password: string, full_name?: string) {
  const res = await fetch(`${API_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Signup failed");
  }
  const data = await res.json();
  saveSession(data.access_token, data.user);
  return data.user as User;
}

async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Login failed");
  }
  const data = await res.json();
  saveSession(data.access_token, data.user);
  return data.user as User;
}

function logout() {
  clearSession();
}

/** Authenticated fetch — attaches the JWT automatically. */
async function apiFetch(path: string, options: RequestInit = {}) {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    clearSession();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Session expired");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

export const auth = { signup, login, logout, getToken, getStoredUser };
export { apiFetch };
