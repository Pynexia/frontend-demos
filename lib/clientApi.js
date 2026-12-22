const API_ROOT = '/api/backend';

function buildQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

async function request(service, path, options = {}) {
  const method = options.method || 'GET';
  const headers = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers || {}),
  };

  let body;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  let response;
  try {
    response = await fetch(`${API_ROOT}/${service}${path}`, {
      method,
      headers,
      body,
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    const error = new Error('Cannot reach the demo server. Is the frontend running?');
    error.status = 0;
    throw error;
  }

  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.errors = Array.isArray(data?.errors) ? data.errors : [];
    throw error;
  }

  return data;
}

export const todoApi = {
  list(params = {}) {
    return request('todo', `/api/v1/tasks${buildQuery(params)}`);
  },
  get(id) {
    return request('todo', `/api/v1/tasks/${encodeURIComponent(id)}`);
  },
  create(payload) {
    return request('todo', '/api/v1/tasks', { method: 'POST', body: payload });
  },
  update(id, payload) {
    return request('todo', `/api/v1/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  updateStatus(id, status) {
    return request('todo', `/api/v1/tasks/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },
  complete(id) {
    return request('todo', `/api/v1/tasks/${encodeURIComponent(id)}/complete`, {
      method: 'PATCH',
    });
  },
  remove(id) {
    return request('todo', `/api/v1/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};

export const authApi = {
  register(payload) {
    return request('auth', '/api/auth/register', { method: 'POST', body: payload });
  },
  login(payload) {
    return request('auth', '/api/auth/login', { method: 'POST', body: payload });
  },
  refresh() {
    return request('auth', '/api/auth/refresh', { method: 'POST' });
  },
  logout() {
    return request('auth', '/api/auth/logout', { method: 'POST' });
  },
  logoutAll() {
    return request('auth', '/api/auth/logout-all', { method: 'POST' });
  },
  me() {
    return request('auth', '/api/users/me');
  },
};

export const crudApi = {
  list(params = {}) {
    return request('crud', `/api/v1/products${buildQuery(params)}`);
  },
  get(id) {
    return request('crud', `/api/v1/products/${encodeURIComponent(id)}`);
  },
  create(payload) {
    return request('crud', '/api/v1/products', { method: 'POST', body: payload });
  },
  replace(id, payload) {
    return request('crud', `/api/v1/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: payload,
    });
  },
  update(id, payload) {
    return request('crud', `/api/v1/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  remove(id) {
    return request('crud', `/api/v1/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};
