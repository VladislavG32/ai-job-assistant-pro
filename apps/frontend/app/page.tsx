import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container-page space-y-6">
      <section className="card">
        <h1 className="text-3xl font-bold mb-2">AI Job Assistant Pro</h1>
        <p className="text-gray-600 mb-4">
          Веб-сервис для анализа вакансий, генерации резюме, подбора вакансий и подготовки к собеседованию.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/register" className="btn btn-primary">
            Начать
          </Link>
          <Link href="/dashboard" className="btn btn-secondary">
            Открыть Dashboard
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="card">
          <h2 className="font-semibold mb-2">Вкладка 1</h2>
          <p className="text-sm text-gray-600">AI-генератор резюме под вакансию + рекомендации к интервью.</p>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Вкладка 2</h2>
          <p className="text-sm text-gray-600">Подбор вакансий по резюме через provider adapters.</p>
        </div>
        <div className="card">
          <h2 className="font-semibold mb-2">Вкладка 3</h2>
          <p className="text-sm text-gray-600">План подготовки к собеседованию (3/7/14 дней), вопросы и чеклист.</p>
        </div>
      </section>
    </main>
  );
}
