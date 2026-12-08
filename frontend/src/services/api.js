const API_BASE_URL = import.meta.env.VITE_API_URL;

async function apiRequest(endpoint, options = {}) {
  const { method = "GET", body = null, token = null } = options;

  const headers = {
    "Content-Type": "application/json"
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = { success: false, message: "Unexpected server response" };
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function registerCustomer(payload) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: payload
  });
}

export function loginUser(payload) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: payload
  });
}

export function fetchHubs() {
  return apiRequest("/hubs");
}

export function toggleHubOperational(hubId, token) {
  return apiRequest(`/hubs/${hubId}`, {
    method: "PATCH",
    token
  });
}

export function bookParcel(payload, token) {
  return apiRequest("/parcels", {
    method: "POST",
    body: payload,
    token
  });
}

export function fetchMyParcels(token) {
  return apiRequest("/parcels/my", {
    token
  });
}

export function cancelParcelById(parcelId, token) {
  return apiRequest(`/parcels/${parcelId}/cancel`, {
    method: "PATCH",
    token
  });
}

export function updateParcelStatusById(parcelId, status, token) {
  return apiRequest(`/parcels/${parcelId}/status`, {
    method: "PATCH",
    body: { status },
    token
  });
}
