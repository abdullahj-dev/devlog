const BASE_URL = process.env.NEXT_PUBLIC_API_URL

// Token helpers:
function getAccessToken() {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access_token");
}

function getRefreshToken() {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("refresh_token");
}

export function saveTokens(access, refresh) {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
}

export function clearTokens() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
}

// Refresh token:
async function refreshAccessToken() {
    const refresh = getRefreshToken();
    if (!refresh) return null;

    const res = await fetch(`${BASE_URL}/users/token/refresh/`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({refresh}),
    });

    if (!res.ok) {
        clearTokens();
        return null;
    }

    const data = await res.json();
    saveTokens(data.access, refresh);
    return data.access;
}

// core fetch wrapper
async function requestSafe(endpoint, options = {}, retry = true) {
  const token = getAccessToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Token expired — try refreshing once
  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return requestSafe(endpoint, options, false);
    }
    // Refresh failed — just throw, don't redirect
    clearTokens();
    throw { status: 401, data: { detail: "Unauthorized" } };
  }

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw { status: res.status, data };
  return data;
}

async function request(endpoint, options = {}, retry = true) {
  const token = getAccessToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && retry) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request(endpoint, options, false);
    }
    clearTokens();
    // Only redirect if we're in the browser
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    return;
  }

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) throw { status: res.status, data };
  return data;
}

// API Functions/endpoints:
export const auth = {
  register: (body) => request("/users/register/", { method: "POST", body: JSON.stringify(body) }),
  login: async (body) => {
    const data = await request("/users/token/", {
      method: "POST",
      body: JSON.stringify(body),
    });
    saveTokens(data.access, data.refresh);
    return data;
  },
  logout: () => {
    clearTokens();
    if (typeof window !== "undefined") window.location.href = "/login";
  },
  me: () => requestSafe("/users/me/"),
  updateMe: (body) => request("/users/me/", { method: "PATCH", body: JSON.stringify(body) }),
};

export const posts = {
    list: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request(`/posts/${query ? "?" + query : ""}`);
    },
    myPosts: () => {
        return request("/posts/?mine=true");
    },
    get: (slug) => request(`/posts/${slug}/`),
    create: (body) => request("/posts/", {method: "POST", body: JSON.stringify(body)}),
    update: (slug, body) => request(`/posts/${slug}/`, {method: "PATCH", body: JSON.stringify(body)}),
    delete: (slug) => request(`/posts/${slug}/`, {method: "DELETE"}),
    publish: (slug) => request(`/posts/${slug}/publish/`, {method: "POST"}),
    unpublish: (slug) => request(`/posts/${slug}/unpublish/`, {method: "POST"}),
};

export const comments = {
    list: (postSlug) => request(`/posts/${postSlug}/comments/`),
    create: (postSlug, body) => request(`/posts/${postSlug}/comments/`, {method: "POST", body: JSON.stringify(body)}),
    delete: (postSlug, commentId) => request(`/posts/${postSlug}/comments/${commentId}/`, {method: "DELETE"}),
};

export const tags = {
    list: () => request("/tags/"),
    get: (slug) => request(`/tags/${slug}/`),
};