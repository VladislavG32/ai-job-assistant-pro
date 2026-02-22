'use client';

import { API_URL } from './env';
import { authStorage } from './auth';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = authStorage.getToken();
  const headers = new Headers(init?.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  register: (payload: { email: string; password: string; name?: string }) =>
    request<{ accessToken: string; user: unknown }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ accessToken: string; user: unknown }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<any>('/me'),
  updateProfile: (payload: any) =>
    request<any>('/me/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  searchVacancies: (payload: { resumeText: string }) =>
    request<any>('/vacancies/search-by-resume', { method: 'POST', body: JSON.stringify(payload) }),
  generateResume: (payload: { vacancyText: string; baseResumeText?: string }) =>
    request<any>('/ai/resume/generate', { method: 'POST', body: JSON.stringify(payload) }),
  generateInterviewPlan: (payload: { vacancyText: string; durationDays?: number }) =>
    request<any>('/interview-prep/generate', { method: 'POST', body: JSON.stringify(payload) }),
};
