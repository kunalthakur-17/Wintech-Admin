// Backend API helper for the standalone Admin CMS app.
// Uses the local Vite proxy during dev and the Vercel backend URL in production.
const API_BASE = (
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.PROD ? "https://wintech-backend.vercel.app" : "")
).replace(/\/+$/, "");

const SEED_LOCAL_ASSETS = new Set([
  "/uploads/wintech-logo.jpg",
  "/uploads/wintech-stage-event.jpg",
]);

// Turn relative /uploads paths into full URLs (keeping the two bundled seed images local).
export function assetUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const normalized = `${url.startsWith("/") ? "" : "/"}${url}`;
  if (SEED_LOCAL_ASSETS.has(normalized)) {
    return normalized;
  }
  return `${API_BASE}${normalized}`;
}

// Shared fetch wrapper with readable error handling for FastAPI responses.
async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data.detail) && data.detail.length > 0) {
        const first = data.detail[0];
        const field = first.loc?.[first.loc.length - 1];
        message = field ? `${field}: ${first.msg}` : first.msg;
      }
    } catch {
      // keep default message
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  return res.json();
}

// All Admin CMS API calls (settings, reasons, courses, videos, celebrations, gallery, media, applications).
export const adminApi = {
  getSummary: () => request("/api/admin/summary"),

  // Institute settings
  getInstitute: () => request("/api/institute"),
  updateInstitute: (payload) =>
    request("/api/institute", { method: "PUT", body: JSON.stringify(payload) }),

  // Reasons
  listReasons: () => request("/api/reasons"),
  createReason: (payload) =>
    request("/api/reasons", { method: "POST", body: JSON.stringify(payload) }),
  updateReason: (id, payload) =>
    request(`/api/reasons/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteReason: (id) => request(`/api/reasons/${id}`, { method: "DELETE" }),

  // Services / Courses
  listServices: () => request("/api/services"),
  createService: (payload) =>
    request("/api/services", { method: "POST", body: JSON.stringify(payload) }),
  updateService: (id, payload) =>
    request(`/api/services/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteService: (id) => request(`/api/services/${id}`, { method: "DELETE" }),

  // Demos
  listDemos: () => request("/api/demos"),
  createDemo: (payload) =>
    request("/api/demos", { method: "POST", body: JSON.stringify(payload) }),
  updateDemo: (id, payload) =>
    request(`/api/demos/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteDemo: (id) => request(`/api/demos/${id}`, { method: "DELETE" }),

  // Celebrations & Friends
  getCelebrations: () => request("/api/celebrations"),
  createCelebrationLink: (payload) =>
    request("/api/celebrations/links", { method: "POST", body: JSON.stringify(payload) }),
  updateCelebrationLink: (id, payload) =>
    request(`/api/celebrations/links/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteCelebrationLink: (id) =>
    request(`/api/celebrations/links/${id}`, { method: "DELETE" }),
  createFriend: (payload) =>
    request("/api/celebrations/friends", { method: "POST", body: JSON.stringify(payload) }),
  updateFriend: (id, payload) =>
    request(`/api/celebrations/friends/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteFriend: (id) => request(`/api/celebrations/friends/${id}`, { method: "DELETE" }),

  // Applications
  listApplications: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request(`/api/applications${suffix}`);
  },
  getApplicationStats: () => request("/api/applications/stats"),
  updateApplicationStatus: (id, payload) =>
    request(`/api/applications/${id}/status`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteApplication: (id) => request(`/api/applications/${id}`, { method: "DELETE" }),

  // Gallery photos
  listGallery: () => request("/api/gallery"),
  addToGallery: (payload) =>
    request("/api/gallery", { method: "POST", body: JSON.stringify(payload) }),
  removeFromGallery: (id) =>
    request(`/api/gallery/${id}`, { method: "DELETE" }),

  // Media uploads
  listMedia: () => request("/api/media"),
  uploadMedia: (payload) =>
    request("/api/media/upload", { method: "POST", body: JSON.stringify(payload) }),
  deleteMedia: (filename) =>
    request(`/api/media/${encodeURIComponent(filename)}`, { method: "DELETE" }),
};
