import { auth } from "../config/firebase.js";

const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const request = async (path, options = {}) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Admin session expired. Please sign in again.");

  const token = await user.getIdToken();
  const response = await fetch(`${BACKEND_BASE_URL}/api/admin${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.message || "Admin request failed");
  return payload;
};

export const adminApi = {
  me: () => request("/me"),
  listHolidayPackages: () => request("/holiday-packages"),
  getHolidayPackage: (state, packageId) =>
    request(`/holiday-packages/${encodeURIComponent(state)}/${encodeURIComponent(packageId)}`),
  updateRates: (state, packageId, rates) =>
    request(`/holiday-packages/${encodeURIComponent(state)}/${encodeURIComponent(packageId)}/rates`, {
      method: "PATCH",
      body: JSON.stringify({ rates }),
    }),
};
