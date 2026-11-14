import { apiRequest } from './client';

export interface User {
  id: number;
  email: string;
  language: 'fi' | 'en';
}

interface AuthResponse {
  message: string;
  user: User;
}

interface MeResponse {
  user: User;
}

export async function register(
  email: string,
  password: string,
  language: 'fi' | 'en' = 'fi',
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, language }),
  });
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentUser(): Promise<User> {
  const response = await apiRequest<MeResponse>('/auth/me');
  return response.user;
}

export async function logout(): Promise<void> {
  await apiRequest<{ message: string }>('/auth/logout', {
    method: 'POST',
  });
}