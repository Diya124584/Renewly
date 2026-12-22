const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error('Cannot reach the Renewly server'); });

  const data = await res.json().catch(() => ({})); // a proxy may return HTML instead of JSON

  // Expired login: clear it and return to the login screen. Login attempts are excluded.
  if (res.status === 401 && token && !path.startsWith('/auth')) {
    localStorage.removeItem('token');
    window.location.reload();
  }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}