const BASE_URL = "http://localhost:5000";

export function getToken() {
  return localStorage.getItem("token");
}

export async function api(path, { method = "GET", body, headers = {} } = {}) {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.msg || `Request failed (${res.status})`);
  }

  return data;
}

export async function apiUpload(path, file, fieldName = "file") {
  const token = getToken();
  const fd = new FormData();
  fd.append(fieldName, file);

  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: fd,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.msg || `Upload failed (${res.status})`);
  }

  return data;
}