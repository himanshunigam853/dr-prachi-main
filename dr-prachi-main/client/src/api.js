const API_URL = (import.meta.env.VITE_API_URL || `http://${window.location.hostname || 'localhost'}:5000/api`).replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export const api = {
  me: () => request('/auth/me'),
  signup: (payload) => request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  contact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  posts: () => request('/posts'),
  managePosts: () => request('/posts/manage'),
  post: (slug) => request(`/posts/${slug}`),
  createPost: (payload) => request('/posts', { method: 'POST', body: JSON.stringify(payload) }),
  updatePost: (id, payload) => request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  restorePost: (id) => request(`/posts/${id}/restore`, { method: 'POST' }),
};
