'use client';

import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';
import { authStorage } from '../../lib/auth';
import { JsonBox } from '../../components/JsonBox';

type Tab = 'profile' | 'resume' | 'vacancies' | 'interview' | 'storage';

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>('profile');
  const [output, setOutput] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function run<T>(fn: () => Promise<T>) {
    setLoading(true);
    try {
      const data = await fn();
      setOutput(data);
    } catch (err) {
      setOutput({ error: err instanceof Error ? err.message : String(err) });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container-page space-y-4">
      <div className="card">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {[
            ['profile', 'Профиль'],
            ['resume', 'AI Резюме'],
            ['vacancies', 'Подбор вакансий'],
            ['interview', 'Подготовка к интервью'],
            ['storage', 'Хранилище'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`btn ${tab === key ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab(key as Tab)}
            >
              {label}
            </button>
          ))}
          <button
            className="btn btn-secondary ml-auto"
            onClick={() => {
              authStorage.clear();
              window.location.href = '/';
            }}
          >
            Выйти
          </button>
        </div>

        {tab === 'profile' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Профиль</h2>
            <div className="flex gap-2">
              <button className="btn btn-secondary" onClick={() => run(() => api.me())}>
                Загрузить мой профиль
              </button>
            </div>
            <form
              className="grid md:grid-cols-2 gap-4"
              onSubmit={(e: FormEvent<HTMLFormElement>) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                run(() =>
                  api.updateProfile({
                    profession: String(f.get('profession') || ''),
                    targetRole: String(f.get('targetRole') || ''),
                    region: String(f.get('region') || ''),
                    salaryTarget: String(f.get('salaryTarget') || ''),
                    skills: String(f.get('skills') || '')
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                    language: 'ru',
                    goal: String(f.get('goal') || ''),
                  }),
                );
              }}
            >
              <div>
                <label className="label">Профессия</label>
                <input className="input" name="profession" defaultValue="Backend Developer" />
              </div>
              <div>
                <label className="label">Целевая роль</label>
                <input className="input" name="targetRole" defaultValue="NestJS Developer" />
              </div>
              <div>
                <label className="label">Регион</label>
                <input className="input" name="region" defaultValue="Remote / EU" />
              </div>
              <div>
                <label className="label">Ожидаемая зарплата</label>
                <input className="input" name="salaryTarget" defaultValue="2500-3500 EUR" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Навыки (через запятую)</label>
                <input
                  className="input"
                  name="skills"
                  defaultValue="TypeScript, NestJS, PostgreSQL, Prisma, Docker, Redis"
                />
              </div>
              <div className="md:col-span-2">
                <label className="label">Цель поиска</label>
                <input className="input" name="goal" defaultValue="Найти удаленную позицию backend developer" />
              </div>
              <div className="md:col-span-2">
                <button className="btn btn-primary" disabled={loading}>
                  Сохранить профиль
                </button>
              </div>
            </form>
          </div>
        )}

        {tab === 'resume' && (
          <form
            className="space-y-4"
            onSubmit={(e: FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(() =>
                api.generateResume({
                  vacancyText: String(f.get('vacancyText') || ''),
                  baseResumeText: String(f.get('baseResumeText') || ''),
                }),
              );
            }}
          >
            <h2 className="text-xl font-semibold">AI Генератор резюме под вакансию</h2>
            <div>
              <label className="label">Текст вакансии</label>
              <textarea
                className="input min-h-40"
                name="vacancyText"
                defaultValue={'NestJS Backend Developer... Требования: TypeScript, PostgreSQL, Redis, Docker...'}
              />
            </div>
            <div>
              <label className="label">Базовое резюме (текст)</label>
              <textarea
                className="input min-h-32"
                name="baseResumeText"
                defaultValue={'Опыт: разработка backend сервисов на Node.js/TypeScript...'}
              />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              Сгенерировать резюме
            </button>
          </form>
        )}

        {tab === 'vacancies' && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(() => api.searchVacancies({ resumeText: String(f.get('resumeText') || '') }));
            }}
          >
            <h2 className="text-xl font-semibold">Подбор вакансий</h2>
            <div>
              <label className="label">Текст резюме</label>
              <textarea
                className="input min-h-32"
                name="resumeText"
                defaultValue={'TypeScript NestJS PostgreSQL Prisma Redis Docker REST API'}
              />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              Найти вакансии
            </button>
          </form>
        )}

        {tab === 'interview' && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(() =>
                api.generateInterviewPlan({
                  vacancyText: String(f.get('vacancyText') || ''),
                  durationDays: Number(f.get('durationDays') || 7),
                }),
              );
            }}
          >
            <h2 className="text-xl font-semibold">Подготовка к собеседованию</h2>
            <div>
              <label className="label">Текст вакансии</label>
              <textarea
                className="input min-h-32"
                name="vacancyText"
                defaultValue={'Backend Developer (NestJS, PostgreSQL, Redis, Docker, microservices)'}
              />
            </div>
            <div>
              <label className="label">План на (дней)</label>
              <input className="input" name="durationDays" type="number" min={3} max={14} defaultValue={7} />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              Сгенерировать план
            </button>
          </form>
        )}

        {tab === 'storage' && (
          <div className="space-y-3">
            <h2 className="text-xl font-semibold">Хранилище (заготовка MVP)</h2>
            <p className="text-sm text-gray-600">
              Здесь будут: сохраненные вакансии, версии резюме, статусы откликов и история изменений.
            </p>
            <div className="grid md:grid-cols-2 gap-3">
              <div className="card">
                <h3 className="font-semibold mb-2">Статусы вакансий</h3>
                <ul className="text-sm list-disc pl-5 text-gray-700">
                  <li>Сохранена</li>
                  <li>Откликнулся</li>
                  <li>Интервью</li>
                  <li>Отказ</li>
                  <li>Оффер</li>
                </ul>
              </div>
              <div className="card">
                <h3 className="font-semibold mb-2">Что подключить дальше</h3>
                <ul className="text-sm list-disc pl-5 text-gray-700">
                  <li>Фильтры и статусы</li>
                  <li>История версий резюме</li>
                  <li>Архив/удаление</li>
                  <li>Сохранение вакансий через API</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {output && (
        <div className="card">
          <h3 className="font-semibold mb-3">Ответ API</h3>
          <JsonBox value={output} />
        </div>
      )}
    </main>
  );
}
