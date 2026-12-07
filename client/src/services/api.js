const API_BASE = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.REACT_APP_API_URL ||
  ""
).replace(/\/+$/, "");

export function resolveAssetUrl(url = "") {
  if (!url) return "";
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  return `${API_BASE}${url.startsWith("/") ? url : `/${url}`}`;
}

async function request(path, { method = "GET", body, token, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running on port 5000.");
  }

  let data = {};
  let isJson = false;
  try {
    data = await response.json();
    isJson = true;
  } catch {
    data = {};
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500 && !isJson
        ? "Server is unavailable. Make sure the backend is running on port 5000."
        : "Request failed.";
    const error = new Error(data.message || fallbackMessage);
    error.status = response.status;
    error.errors = data.errors || {};
    throw error;
  }

  return data;
}

/* ---------- Auth & Profile ---------- */

export function registerUser(payload) {
  return request("/api/auth/register", { method: "POST", body: payload });
}

export function loginUser(payload) {
  return request("/api/auth/login", { method: "POST", body: payload });
}

export function fetchProfile(token) {
  return request("/api/auth/me", { token });
}

export function updateProfile(token, payload) {
  return request("/api/auth/profile", { method: "PUT", body: payload, token });
}

export function changePassword(token, payload) {
  return request("/api/auth/password", { method: "PUT", body: payload, token });
}

/* ---------- Books & Catalog ---------- */

export function fetchLibraryStats() {
  return request("/api/books/stats");
}

export function fetchBooks({ q = "", category = "all", resourceType = "all", availableOnly = false } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set("q", q.trim());
  if (category && category !== "all") params.set("category", category);
  if (resourceType && resourceType !== "all") params.set("resourceType", resourceType);
  if (availableOnly) params.set("availableOnly", "true");
  const qs = params.toString();
  return request(`/api/books${qs ? `?${qs}` : ""}`);
}

export function fetchBookById(id) {
  return request(`/api/books/${id}`);
}

export function createBook(token, payload) {
  return request("/api/books", { method: "POST", body: payload, token });
}

export function updateBook(token, id, payload) {
  return request(`/api/books/${id}`, { method: "PUT", body: payload, token });
}

export function deleteBook(token, id) {
  return request(`/api/books/${id}`, { method: "DELETE", token });
}

export function uploadBookCover(token, file) {
  const formData = new FormData();
  formData.append("cover", file);
  return request("/api/uploads/cover", {
    method: "POST",
    body: formData,
    token,
    isFormData: true,
  });
}

/* ---------- Reviews ---------- */

export function fetchBookReviews(bookId) {
  return request(`/api/books/${bookId}/reviews`);
}

export function submitBookReview(token, bookId, payload) {
  return request(`/api/books/${bookId}/reviews`, {
    method: "POST",
    body: payload,
    token,
  });
}

export function deleteBookReview(token, reviewId) {
  return request(`/api/reviews/${reviewId}`, {
    method: "DELETE",
    token,
  });
}

/* ---------- Reservations & Loans (Cart) ---------- */

export function fetchReservations(token, scope = "mine") {
  return request(`/api/reservations?scope=${encodeURIComponent(scope)}`, { token });
}

export function submitReservation(token, payload) {
  return request("/api/reservations", { method: "POST", body: payload, token });
}

export function checkoutReservation(token, id) {
  return request(`/api/reservations/${id}/checkout`, { method: "PATCH", token });
}

export function returnReservation(token, id) {
  return request(`/api/reservations/${id}/return`, { method: "PATCH", token });
}

export function cancelReservation(token, id) {
  return request(`/api/reservations/${id}/cancel`, { method: "PATCH", token });
}
