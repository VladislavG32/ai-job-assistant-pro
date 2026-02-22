'use client';

import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';
import { authStorage } from '../../lib/auth';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const form = new FormData(e.currentTarget);
    try {
      const result = await api.login({
        email: String(form.get('email') || ''),
        password: String(form.get('password') || ''),
      });
      authStorage.setToken(result.accessToken);
      window.location.href = '/dashboard';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-page max-w-xl">
      <div className="card">
        <h1 className="text-2xl font-bold mb-4">Вход</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" name="email" type="email" required defaultValue="demo@example.com" />
          </div>
          <div>
            <label className="label">Пароль</label>
            <input className="input" name="password" type="password" required defaultValue="Demo12345!" />
          </div>
          {error && <p className="text-sm text-red-600 whitespace-pre-wrap">{error}</p>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Входим...' : 'Войти'}
          </button>
        </form>
      </div>
    </main>
  );
}
