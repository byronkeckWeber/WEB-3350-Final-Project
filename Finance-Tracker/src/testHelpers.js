import { vi } from 'vitest';

// A tiny pretend Firebase: it keeps data in memory and answers GET, POST, PATCH, DELETE
export function fakeFirebase(initialData) {
  const db = structuredClone(initialData);
  let nextId = 1;

  return vi.fn(async (url, options = {}) => {
    const path = String(url).match(/\.firebaseio\.com\/(.*?)\.json/)[1];
    const [node, id] = path.split('/');
    const method = options.method ?? 'GET';

    if (method === 'POST') {
      const newId = `new-${nextId++}`;
      db[node] = db[node] ?? {};
      db[node][newId] = JSON.parse(options.body);
      return { ok: true, json: async () => ({ name: newId }) };
    }

    if (method === 'PATCH') {
      Object.assign(db[node][id], JSON.parse(options.body));
      return { ok: true, json: async () => db[node][id] };
    }

    if (method === 'DELETE') {
      delete db[node][id];
      return { ok: true, json: async () => null };
    }

    return { ok: true, json: async () => (node ? db[node] : db) };
  });
}

// The app keeps the login in localStorage, these are the same keys
export function logIn() {
  localStorage.setItem('token', 'tok');
  localStorage.setItem('expiration', '2999-01-01T00:00:00.000Z');
}
