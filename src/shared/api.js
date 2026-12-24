

const BASE = "https://route-posts.routemisr.com";
export async function request(path, token, options = {}) {
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.body && !(options.body instanceof FormData)
      ? { "Content-Type": "application/json" }
      : {}),
    ...options.headers,
  };
  const response = await fetch(BASE + path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false)
    throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
export const tokenOf = (result) => result?.data?.token || result?.token;
export const objectOf = (result, key) =>
  result?.data?.[key] || result?.[key] || result?.data || result;
