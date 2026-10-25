// src/services/authService.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export type RegisterPayload = {
  username: string;
  email: string;
  password: string;
};

export async function registerUser(payload: RegisterPayload) {
  const res = await fetch(`${API_URL}/api/admin/auth/register`, { // adjust to your real endpoint
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data;
}
export type loginPayload = {
  email: string;
  password: string;
};

export async function loginUser(payload: loginPayload) {
  const res = await fetch(`${API_URL}/api/admin/auth/login`, { // adjust to your real endpoint
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data;
}