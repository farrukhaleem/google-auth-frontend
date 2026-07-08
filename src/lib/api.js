const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

async function request(path, { token, body, method = "GET", headers = {} } = {}) {
  const requestHeaders = { ...headers };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      (Array.isArray(data?.message) ? data.message.join(", ") : null) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
}

export function signup(payload) {
  return request("/auth/signup", { method: "POST", body: payload });
}

export function signin(payload) {
  return request("/auth/signin", { method: "POST", body: payload });
}

export function signInWithGoogle(idToken) {
  return request("/auth/google", { method: "POST", body: { idToken } });
}

export function getProfile(token) {
  return request("/users/profile", { token });
}

export function updateProfile(token, payload) {
  return request("/users/profile", { method: "PATCH", token, body: payload });
}
