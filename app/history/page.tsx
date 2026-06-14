import Link from 'next/link';
import { getAll } from '../api/research/storage';
import DeleteButton from './DeleteButton';

interface ResearchSummary {
  id: string;
  topic: string;
  createdAt: string;
  factsCount: number;
}

async function getResearchList(): Promise<ResearchSummary[]> {
  const all = await getAll();
  return all.map(r => ({
    id: r.id,
    topic: r.topic,
    createdAt: r.createdAt.toISOString(),
    factsCount: r.evidence?.length || 0
  }));
}

export default async function HistoryPage() {
  const list = await getResearchList();

  return (
    <div className="container">
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>☽</span>
          Эзотерика-исследователь
        </h1>
        <nav style={{ display: 'flex', gap: '1.5rem' }}>
          <Link href="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', transition: 'color 0.2s' }}>
            Главная
          </Link>
          <Link href="/history" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>
            История
          </Link>
          <Link href="/analytics" style={{ color: 'var(--text-secondary)', textDecoration: 'none', transition: 'color 0.2s' }}>
            Аналитика
          </Link>
        </nav>
      </header>

      <h2 className="heading" style={{ marginBottom: '2rem' }}>История исследований</h2>

      {list.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>Пока нет сохранённых исследований</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {list.map(item => (
            <div key={item.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <h3 className="heading" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                    <Link href={`/results/${item.id}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      {item.topic}
                    </Link>
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {new Date(item.createdAt).toLocaleString('ru-RU')} • {item.factsCount} фактов
                  </p>
                </div>
                <DeleteButton id={item.id} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
