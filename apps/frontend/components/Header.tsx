'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { authStorage } from '../lib/auth';

export function Header() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(authStorage.getToken());
  }, []);

  return (
    <header className="border-b bg-white">
      <div className="container-page py-3 flex items-center justify-between">
        <Link href="/" className="font-bold text-lg">
          AI Job Assistant Pro
        </Link>
        <nav className="flex gap-2">
          <Link className="btn btn-secondary" href="/dashboard">
            Dashboard
          </Link>
          {!token ? (
            <>
              <Link className="btn btn-secondary" href="/login">
                Вход
              </Link>
              <Link className="btn btn-primary" href="/register">
                Регистрация
              </Link>
            </>
          ) : (
            <button
              className="btn btn-secondary"
              onClick={() => {
                authStorage.clear();
                window.location.href = '/';
              }}
            >
              Выйти
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
