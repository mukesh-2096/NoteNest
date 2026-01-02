// small helper to get backend base url and token helpers
export const BACKEND = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '');

// Network error handler
export function handleNetworkError(error) {
  // Check if it's a network error
  if (error.message === 'Failed to fetch' || !navigator.onLine) {
    // Redirect to error page
    window.location.href = '/error';
    return true;
  }
  return false;
}

export function saveToken(token) {
  if (typeof window !== 'undefined') localStorage.setItem('nn_token', token);
}

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('nn_token');
}

export function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function clearToken() {
  if (typeof window !== 'undefined') localStorage.removeItem('nn_token');
}

export function logout() {
  // For stateless JWT, logging out is just clearing the token on the client
  clearToken();
  // Also clear recent notes to prevent data from previous user
  clearRecentNotes();
}

// Fetch current user from backend using stored JWT. Returns user object or null.
export async function fetchMe() {
  try {
    const headers = authHeaders();
    const res = await fetch(`${BACKEND}/api/auth/me`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('fetchMe error:', err);
    return null;
  }
}

// Update current user (name only)
export async function updateUser(userData) {
  try {
    const res = await fetch(`${BACKEND}/api/auth/me`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(userData),
    });
    if (!res.ok) {
      const error = await res.json();
      throw error;
    }
    return await res.json();
  } catch (err) {
    console.error('updateUser error:', err);
    throw err;
  }
}

// Notes API
export async function createNote(note) {
  try {
    const res = await fetch(`${BACKEND}/api/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(note),
    });
    if (!res.ok) throw await res.json();
    return await res.json();
  } catch (err) {
    console.error('createNote error:', err);
    throw err;
  }
}

export async function getNotes() {
  try {
    const res = await fetch(`${BACKEND}/api/notes`, { headers: authHeaders() });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('getNotes error:', err);
    return [];
  }
}

export async function getNote(id) {
  try {
    const res = await fetch(`${BACKEND}/api/notes/${id}`, { headers: authHeaders() });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('getNote error:', err);
    return null;
  }
}

export async function updateNote(id, note) {
  try {
    const res = await fetch(`${BACKEND}/api/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(note),
    });
    if (!res.ok) throw await res.json();
    return await res.json();
  } catch (err) {
    console.error('updateNote error:', err);
    throw err;
  }
}

export async function deleteNote(id) {
  try {
    const res = await fetch(`${BACKEND}/api/notes/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) throw await res.json();
    return await res.json();
  } catch (err) {
    console.error('deleteNote error:', err);
    throw err;
  }
}

export async function togglePinNote(id) {
  try {
    const res = await fetch(`${BACKEND}/api/notes/${id}/pin`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    if (!res.ok) throw await res.json();
    return await res.json();
  } catch (err) {
    console.error('togglePinNote error:', err);
    throw err;
  }
}

// Delete current authenticated user account and their notes
export async function deleteAccount() {
  try {
    const res = await fetch(`${BACKEND}/api/auth/me`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) throw await res.json();
    return await res.json();
  } catch (err) {
    console.error('deleteAccount error:', err);
    throw err;
  }
}

// Recent Notes Tracking
const RECENT_NOTES_KEY = 'nn_recent_notes';
const MAX_RECENT_NOTES = 3;

export function addRecentNote(note) {
  if (typeof window === 'undefined' || !note) return;
  
  try {
    let recent = JSON.parse(localStorage.getItem(RECENT_NOTES_KEY) || '[]');
    
    // Remove if already exists to avoid duplicates
    recent = recent.filter(n => n._id !== note._id);
    
    // Add to beginning
    recent.unshift({
      _id: note._id,
      title: note.title,
      content: note.content,
      updatedAt: note.updatedAt || new Date().toISOString(),
    });
    
    // Keep only MAX_RECENT_NOTES
    recent = recent.slice(0, MAX_RECENT_NOTES);
    
    localStorage.setItem(RECENT_NOTES_KEY, JSON.stringify(recent));
  } catch (err) {
    console.error('addRecentNote error:', err);
  }
}

export function getRecentNotes() {
  if (typeof window === 'undefined') return [];
  
  try {
    return JSON.parse(localStorage.getItem(RECENT_NOTES_KEY) || '[]');
  } catch (err) {
    console.error('getRecentNotes error:', err);
    return [];
  }
}

export function clearRecentNotes() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(RECENT_NOTES_KEY);
  }
}
