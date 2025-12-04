const API_BASE = 'http://localhost:4000';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  cardId: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export async function loginWithKarta(): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/auth/login-karta`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return response.json();
}

export async function getCurrentUser(token: string): Promise<{ user: User }> {
  const response = await fetch(`${API_BASE}/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to get user');
  }

  return response.json();
}

