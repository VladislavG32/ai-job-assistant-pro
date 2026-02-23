'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { authStorage } from '../../lib/auth';
import { JsonBox } from '../../components/JsonBox';

type Tab = 'profile' | 'resume' | 'vacancies' | 'interview' | 'storage';

type ProfileFormState = {
  profession: string;
  targetRole: string;
  seniority: string;
  country: string;
  region: string;
  salaryTarget: string;
  expectedSalaryMin: string;
  expectedSalaryMax: string;
  salaryCurrency: 'RUB' | 'USD' | 'EUR';
  salaryPeriod: 'MONTH' | 'YEAR';
  workFormat: 'REMOTE' | 'HYBRID' | 'OFFICE';
  skills: string;
  goal: string;
};

const DEFAULT_PROFILE_FORM: ProfileFormState = {
  profession: '',
  targetRole: '',
  seniority: 'MIDDLE_2_5',
  country: 'Россия',
  region: 'Москва',
  salaryTarget: '',
  expectedSalaryMin: '',
  expectedSalaryMax: '',
  salaryCurrency: 'RUB',
  salaryPeriod: 'MONTH',
  workFormat: 'REMOTE',
  skills: '',
  goal: '',
};

const SENIORITY_OPTIONS = [
  { value: 'INTERN_0_1', label: 'Intern (0–1 год опыта)' },
  { value: 'JUNIOR_0_2', label: 'Junior (0–2 года опыта)' },
  { value: 'JUNIOR_PLUS_1_3', label: 'Junior+ (1–3 года опыта)' },
  { value: 'MIDDLE_2_5', label: 'Middle (2–5 лет опыта)' },
  { value: 'MIDDLE_PLUS_4_6', label: 'Middle+ (4–6 лет опыта)' },
  { value: 'SENIOR_5_8', label: 'Senior (5–8 лет опыта)' },
  { value: 'LEAD_7_PLUS', label: 'Lead (7+ лет опыта)' },
  { value: 'PRINCIPAL_10_PLUS', label: 'Principal (10+ лет опыта)' },
] as const;

const PROFESSION_SUGGESTIONS = [
  'Backend Developer',
  'Frontend Developer',
  'Fullstack Developer',
  'Node.js Developer',
  'NestJS Developer',
  'React Developer',
  'Next.js Developer',
  'Python Developer',
  'Java Developer',
  'Kotlin Developer',
  'Go Developer',
  '.NET Developer',
  'PHP Developer',
  'Laravel Developer',
  'DevOps Engineer',
  'Site Reliability Engineer',
  'Cloud Engineer',
  'Data Engineer',
  'Data Analyst',
  'BI Analyst',
  'Data Scientist',
  'ML Engineer',
  'AI Engineer',
  'QA Engineer',
  'QA Automation Engineer',
  'Mobile Developer',
  'Android Developer',
  'iOS Developer',
  'Flutter Developer',
  'React Native Developer',
  'System Analyst',
  'Business Analyst',
  'Product Analyst',
  'Product Manager',
  'Project Manager',
  'Scrum Master',
  'Technical Writer',
  'UX Designer',
  'UI Designer',
  'UX/UI Designer',
  'Graphic Designer',
  'Solution Architect',
  'Software Architect',
  'Security Engineer',
  'Penetration Tester',
  'Network Engineer',
  'System Administrator',
  'Database Administrator',
  'Support Engineer',
  'Customer Success Manager',
  'Recruiter',
  'Technical Recruiter',
  'Sales Manager',
  'Account Manager',
  'Marketing Manager',
  'Content Manager',
  'SEO Specialist',
  'SMM Specialist',
  'Finance Analyst',
  'Accountant',
  'Operations Manager',
  'Legal Counsel',
];

const COUNTRY_OPTIONS = [
  'Россия',
  'Казахстан',
  'Беларусь',
  'Армения',
  'Грузия',
  'Узбекистан',
  'Германия',
  'Польша',
  'Чехия',
  'Нидерланды',
  'Великобритания',
  'ОАЭ',
  'США',
  'Remote / Global',
] as const;

const REGIONS_BY_COUNTRY: Record<string, string[]> = {
  Россия: ['Москва', 'Санкт-Петербург', 'Казань', 'Новосибирск', 'Екатеринбург', 'Нижний Новгород', 'Самара', 'Remote по РФ'],
  Казахстан: ['Алматы', 'Астана', 'Шымкент', 'Караганда', 'Remote по Казахстану'],
  Беларусь: ['Минск', 'Гомель', 'Брест', 'Витебск', 'Remote по Беларуси'],
  Армения: ['Ереван', 'Гюмри', 'Remote по Армении'],
  Грузия: ['Тбилиси', 'Батуми', 'Кутаиси', 'Remote по Грузии'],
  Узбекистан: ['Ташкент', 'Самарканд', 'Remote по Узбекистану'],
  Германия: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Remote в Германии'],
  Польша: ['Warsaw', 'Krakow', 'Wroclaw', 'Gdansk', 'Remote в Польше'],
  Чехия: ['Prague', 'Brno', 'Remote в Чехии'],
  Нидерланды: ['Amsterdam', 'Rotterdam', 'Eindhoven', 'Remote в Нидерландах'],
  Великобритания: ['London', 'Manchester', 'Bristol', 'Remote в UK'],
  ОАЭ: ['Dubai', 'Abu Dhabi', 'Remote в ОАЭ'],
  США: ['New York', 'San Francisco', 'Austin', 'Seattle', 'Remote в США'],
  'Remote / Global': ['Remote / Global', 'Remote / EU', 'Remote / CIS', 'Remote / Worldwide'],
};

function inferCountryFromProfile(profile: any): string {
  const rawCountry = String(profile?.country ?? '').trim();
  if (rawCountry) return rawCountry;

  const region = String(profile?.region ?? '').toLowerCase();
  if (region.includes('remote')) return 'Remote / Global';
  if (region.includes('моск') || region.includes('санкт') || region.includes('казан')) return 'Россия';
  if (region.includes('минск')) return 'Беларусь';
  if (region.includes('алмат') || region.includes('астан')) return 'Казахстан';
  if (region.includes('ерев')) return 'Армения';
  if (region.includes('тбили')) return 'Грузия';
  if (region.includes('берлин')) return 'Германия';
  if (region.includes('варшав')) return 'Польша';
  if (region.includes('лондон')) return 'Великобритания';
  if (region.includes('дубай')) return 'ОАЭ';
  return DEFAULT_PROFILE_FORM.country;
}

function normalizeSeniority(raw: unknown): string {
  const value = String(raw ?? '').trim();
  if (!value) return DEFAULT_PROFILE_FORM.seniority;

  const upper = value.toUpperCase();
  const exact = SENIORITY_OPTIONS.find((s) => s.value === upper);
  if (exact) return exact.value;

  if (upper.includes('MIDDLE')) return 'MIDDLE_2_5';
  if (upper.includes('SENIOR')) return 'SENIOR_5_8';
  if (upper.includes('LEAD')) return 'LEAD_7_PLUS';
  if (upper.includes('JUNIOR')) return 'JUNIOR_0_2';
  if (upper.includes('INTERN')) return 'INTERN_0_1';
  if (upper.includes('PRINCIPAL')) return 'PRINCIPAL_10_PLUS';

  return DEFAULT_PROFILE_FORM.seniority;
}

function normalizeProfileFromApi(data: any): ProfileFormState | null {
  const profile = data?.profile ?? data?.user?.profile ?? null;
  if (!profile) return null;

  const country = inferCountryFromProfile(profile);
  const region = String(profile?.region ?? '').trim();

  const skillsRaw = Array.isArray(profile?.skills)
    ? profile.skills
    : Array.isArray(profile?.skillsJson)
      ? profile.skillsJson
      : [];

  const defaultRegionOptions = REGIONS_BY_COUNTRY[country] ?? [];

  return {
    profession: String(profile?.profession ?? ''),
    targetRole: String(profile?.targetRole ?? ''),
    seniority: normalizeSeniority(profile?.seniority),
    country,
    region: region || defaultRegionOptions[0] || '',
    salaryTarget: String(profile?.salaryTarget ?? ''),
    expectedSalaryMin: profile?.expectedSalaryMin != null ? String(profile.expectedSalaryMin) : '',
    expectedSalaryMax: profile?.expectedSalaryMax != null ? String(profile.expectedSalaryMax) : '',
    salaryCurrency: (profile?.salaryCurrency ?? 'RUB') as ProfileFormState['salaryCurrency'],
    salaryPeriod: (profile?.salaryPeriod ?? 'MONTH') as ProfileFormState['salaryPeriod'],
    workFormat: (profile?.workFormat ?? 'REMOTE') as ProfileFormState['workFormat'],
    skills: skillsRaw.join(', '),
    goal: String(profile?.goal ?? ''),
  };
}

export default function DashboardPage() {
  const [tab, setTab] = useState<Tab>('profile');
  const [output, setOutput] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileFormState>(DEFAULT_PROFILE_FORM);
  const [profileNotice, setProfileNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [useCustomRegionInput, setUseCustomRegionInput] = useState(false);

  const regionOptions = useMemo(() => {
    const base = REGIONS_BY_COUNTRY[profileForm.country] ?? [];
    const currentRegion = profileForm.region.trim();
    if (currentRegion && !base.includes(currentRegion)) {
      return [currentRegion, ...base];
    }
    return base;
  }, [profileForm.country, profileForm.region]);

  function getFriendlyErrorMessage(err: unknown) {
    const text = err instanceof Error ? err.message : String(err);
    const lower = text.toLowerCase();

    if (text.includes('401') || lower.includes('unauthorized')) {
      return 'Сессия истекла или недействительна. Войдите заново.';
    }

    if (text.includes('400')) {
      return 'Проверьте данные формы и попробуйте ещё раз.';
    }

    return text;
  }

  async function run<T>(fn: () => Promise<T>, successNotice?: string) {
    setLoading(true);
    try {
      const data = await fn();
      setOutput(data);
      if (successNotice) {
        setProfileNotice({ type: 'success', text: successNotice });
      }
      return data;
    } catch (err) {
      const friendlyMessage = getFriendlyErrorMessage(err);
      setOutput({ error: friendlyMessage });
      setProfileNotice({ type: 'error', text: friendlyMessage });
      return undefined as T;
    } finally {
      setLoading(false);
    }
  }

  async function loadMyProfileIntoForm(showNotice = true) {
    setLoading(true);
    try {
      const data = await api.me();
      setOutput(data);

      const next = normalizeProfileFromApi(data);
      if (next) {
        setProfileForm(next);
        const standardRegions = REGIONS_BY_COUNTRY[next.country] ?? [];
        setUseCustomRegionInput(!standardRegions.includes(next.region));
        if (showNotice) setProfileNotice({ type: 'success', text: 'Профиль загружен из базы.' });
      } else if (showNotice) {
        setProfileNotice({ type: 'error', text: 'Профиль ещё не заполнен. Показываю пустую форму.' });
      }
    } catch (err) {
      const friendlyMessage = getFriendlyErrorMessage(err);
      setOutput({ error: friendlyMessage });
      if (showNotice) setProfileNotice({ type: 'error', text: friendlyMessage });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMyProfileIntoForm(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setProfileValue<K extends keyof ProfileFormState>(key: K, value: ProfileFormState[K]) {
    setProfileForm((prev) => ({ ...prev, [key]: value }));
    if (profileNotice) setProfileNotice(null);
  }

  function onCountryChange(country: string) {
    const nextRegions = REGIONS_BY_COUNTRY[country] ?? [];
    setProfileForm((prev) => ({
      ...prev,
      country,
      region: nextRegions.includes(prev.region) ? prev.region : nextRegions[0] ?? '',
    }));
    setUseCustomRegionInput(false);
    if (profileNotice) setProfileNotice(null);
  }

  async function submitProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const min = profileForm.expectedSalaryMin.trim();
    const max = profileForm.expectedSalaryMax.trim();

    if (min && max && Number(min) > Number(max)) {
      setProfileNotice({ type: 'error', text: 'Ошибка: «Зарплата от» не может быть больше «Зарплата до».', });
      return;
    }

    setProfileNotice(null);
    await run(async () => {
      const result = await api.updateProfile({
        profession: profileForm.profession.trim(),
        targetRole: profileForm.targetRole.trim(),
        seniority: profileForm.seniority,
        country: profileForm.country,
        region: profileForm.region,
        salaryTarget: profileForm.salaryTarget.trim(),
        expectedSalaryMin: min ? Number(min) : undefined,
        expectedSalaryMax: max ? Number(max) : undefined,
        salaryCurrency: profileForm.salaryCurrency,
        salaryPeriod: profileForm.salaryPeriod,
        workFormat: profileForm.workFormat,
        skills: profileForm.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        language: 'ru',
        goal: profileForm.goal.trim(),
      });

      const next = normalizeProfileFromApi(result);
      if (next) {
        setProfileForm(next);
      }
      return result;
    }, 'Профиль сохранён.');
  }

  return (
    <main className="container-page space-y-4">
      <div className="card">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {[
            ['profile', 'Профиль'],
            ['resume', 'AI Резюме'],
            ['vacancies', 'Подбор вакансий'],
            ['interview', 'Подготовка к собеседованию'],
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
              <button className="btn btn-secondary" type="button" onClick={() => void loadMyProfileIntoForm()} disabled={loading}>
                Загрузить мой профиль
              </button>
            </div>

            {profileNotice && (
              <div
                className={`text-sm rounded-xl border px-3 py-2 ${
                  profileNotice.type === 'success'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}
              >
                {profileNotice.text}
              </div>
            )}

            <form className="grid md:grid-cols-2 gap-4" onSubmit={submitProfile}>
              <div>
                <label className="label">Профессия (поиск по списку)</label>
                <input
                  className="input"
                  name="profession"
                  list="profession-options"
                  value={profileForm.profession}
                  onChange={(e) => setProfileValue('profession', e.target.value)}
                  placeholder="Начни вводить: Backend Developer, QA Engineer..."
                />
                <datalist id="profession-options">
                  {PROFESSION_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="label">Целевая роль</label>
                <input
                  className="input"
                  name="targetRole"
                  list="profession-options"
                  value={profileForm.targetRole}
                  onChange={(e) => setProfileValue('targetRole', e.target.value)}
                  placeholder="Например: NestJS Developer"
                />
              </div>

              <div>
                <label className="label">Опыт / уровень</label>
                <select
                  className="input"
                  name="seniority"
                  value={profileForm.seniority}
                  onChange={(e) => setProfileValue('seniority', e.target.value)}
                >
                  {SENIORITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Формат работы</label>
                <select
                  className="input"
                  name="workFormat"
                  value={profileForm.workFormat}
                  onChange={(e) => setProfileValue('workFormat', e.target.value as ProfileFormState['workFormat'])}
                >
                  <option value="REMOTE">Удалённо</option>
                  <option value="HYBRID">Гибрид</option>
                  <option value="OFFICE">Офис</option>
                </select>
              </div>

              <div>
                <label className="label">Страна</label>
                <select
                  className="input"
                  name="country"
                  value={profileForm.country}
                  onChange={(e) => onCountryChange(e.target.value)}
                >
                  {COUNTRY_OPTIONS.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="label">Регион / город</label>
                  <button
                    type="button"
                    className="text-xs underline opacity-80 hover:opacity-100"
                    onClick={() => {
                      if (useCustomRegionInput) {
                        const standardRegions = REGIONS_BY_COUNTRY[profileForm.country] ?? [];
                        setProfileForm((prev) => ({
                          ...prev,
                          region: standardRegions.includes(prev.region) ? prev.region : (standardRegions[0] ?? ''),
                        }));
                        setUseCustomRegionInput(false);
                      } else {
                        setUseCustomRegionInput(true);
                      }
                      if (profileNotice) setProfileNotice(null);
                    }}
                  >
                    {useCustomRegionInput ? 'Выбрать из списка' : 'Свой вариант'}
                  </button>
                </div>

                {!useCustomRegionInput ? (
                  <select
                    className="input"
                    name="region"
                    value={profileForm.region}
                    onChange={(e) => setProfileValue('region', e.target.value)}
                  >
                    {regionOptions.length === 0 ? (
                      <option value="">Сначала выбери страну</option>
                    ) : (
                      regionOptions.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))
                    )}
                  </select>
                ) : (
                  <input
                    className="input"
                    name="region"
                    value={profileForm.region}
                    onChange={(e) => setProfileValue('region', e.target.value)}
                    placeholder="Введите свой город / регион"
                  />
                )}

                <p className="mt-1 text-xs text-gray-500">
                  {useCustomRegionInput
                    ? 'Можно указать любой город/регион вручную.'
                    : 'Если нужного варианта нет — нажми «Свой вариант». '}
                </p>
              </div>

              <div>
                <label className="label">Комментарий по зарплате (необязательно)</label>
                <input
                  className="input"
                  name="salaryTarget"
                  placeholder="Например: на руки, бонусы, только вилка от 200k"
                  value={profileForm.salaryTarget}
                  onChange={(e) => setProfileValue('salaryTarget', e.target.value)}
                />
              </div>

              <div>
                <label className="label">Зарплата от</label>
                <input
                  className="input"
                  name="expectedSalaryMin"
                  type="number"
                  min={0}
                  value={profileForm.expectedSalaryMin}
                  onChange={(e) => setProfileValue('expectedSalaryMin', e.target.value)}
                />
              </div>

              <div>
                <label className="label">Зарплата до</label>
                <input
                  className="input"
                  name="expectedSalaryMax"
                  type="number"
                  min={0}
                  value={profileForm.expectedSalaryMax}
                  onChange={(e) => setProfileValue('expectedSalaryMax', e.target.value)}
                />
              </div>

              <div>
                <label className="label">Валюта</label>
                <select
                  className="input"
                  name="salaryCurrency"
                  value={profileForm.salaryCurrency}
                  onChange={(e) => setProfileValue('salaryCurrency', e.target.value as ProfileFormState['salaryCurrency'])}
                >
                  <option value="RUB">RUB (₽)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>

              <div>
                <label className="label">Период</label>
                <select
                  className="input"
                  name="salaryPeriod"
                  value={profileForm.salaryPeriod}
                  onChange={(e) => setProfileValue('salaryPeriod', e.target.value as ProfileFormState['salaryPeriod'])}
                >
                  <option value="MONTH">В месяц</option>
                  <option value="YEAR">В год</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">
                  Основная зарплата задаётся полями «от/до + валюта + период». Комментарий — только для пояснений.
                </p>
              </div>

              <div className="md:col-span-2">
                <label className="label">Навыки (через запятую)</label>
                <input
                  className="input"
                  name="skills"
                  value={profileForm.skills}
                  onChange={(e) => setProfileValue('skills', e.target.value)}
                  placeholder="TypeScript, NestJS, PostgreSQL..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="label">Цель поиска</label>
                <input
                  className="input"
                  name="goal"
                  value={profileForm.goal}
                  onChange={(e) => setProfileValue('goal', e.target.value)}
                  placeholder="Например: Найти удалённую позицию backend developer"
                />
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


