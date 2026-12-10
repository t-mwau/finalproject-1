const configuredApiBase = import.meta.env.VITE_API_BASE_URL;
const API_BASE = (
  configuredApiBase ||
  (import.meta.env.DEV ? "http://127.0.0.1:8000/api" : "")
).replace(/\/$/, "");

let csrfToken = "";

function csrfCookie() {
  const token = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("csrftoken="));
  return token ? decodeURIComponent(token.slice("csrftoken=".length)) : "";
}

function describeError(data, status) {
  if (typeof data?.detail === "string") return data.detail;
  if (data && typeof data === "object") {
    const messages = Object.entries(data).flatMap(([field, value]) => {
      const entries = Array.isArray(value) ? value : [value];
      return entries.map((message) =>
        typeof message === "string" ? `${field}: ${message}` : `${field}: invalid value`,
      );
    });
    if (messages.length) return messages.join(" ");
  }
  return `Request failed (${status}).`;
}

async function request(path, { method = "GET", body } = {}) {
  if (!API_BASE) {
    throw new Error("Set VITE_API_BASE_URL to your deployed API before building the frontend.");
  }
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = csrfToken || csrfCookie();
  if (method !== "GET" && token) headers["X-CSRFToken"] = token;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = response.status === 204 ? "" : await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`The server returned an unreadable response (${response.status}).`);
    }
  }
  if (!response.ok) throw new Error(describeError(data, response.status));
  return data;
}

async function prepareCsrf() {
  const data = await request("/csrf/");
  csrfToken = data?.csrfToken || csrfCookie();
}

export const api = {
  currentUser: () => request("/me/"),
  login: async (credentials) => {
    await prepareCsrf();
    return request("/login/", { method: "POST", body: credentials });
  },
  register: async (details) => {
    await prepareCsrf();
    return request("/register/", { method: "POST", body: details });
  },
  logout: async () => {
    await prepareCsrf();
    return request("/logout/", { method: "POST", body: {} });
  },
  lessons: () => request("/learning-content/"),
  progress: () => request("/progress/"),
  submitAttempt: async (attempt) => {
    await prepareCsrf();
    return request("/progress/attempts/", { method: "POST", body: attempt });
  },
};
