'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface AnalyticsData {
  total: number;
  themes: Array<{ topic: string; date: string }>;
  topPatterns: Array<{ pattern: string; count: number }>;
  crossAnalysis?: {
    connections: Array<{ themes: string[]; strength: number }>;
    insights: string[];
  };
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.topPatterns)) {
          setAnalytics(data);
        } else {
          console.error('Analytics API error:', data);
          setAnalytics(null);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="container">
        <header className="header">
          <h1 className="logo">☽ Эзотерика-исследователь</h1>
          <nav className="nav">
            <Link href="/" className="nav-link">Главная</Link>
            <Link href="/history" className="nav-link">История</Link>
            <Link href="/analytics" className="nav-link active">Аналитика</Link>
          </nav>
        </header>
        <div className="pulse-symbol">✦</div>
        <p style={{ textAlign: 'center', marginTop: '1rem' }}>Собираем данные...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="container">
        <header className="header">
          <h1 className="logo">☽ Эзотерика-исследователь</h1>
          <nav className="nav">
            <Link href="/" className="nav-link">Главная</Link>
            <Link href="/history" className="nav-link">История</Link>
            <Link href="/analytics" className="nav-link active">Аналитика</Link>
          </nav>
        </header>
        <p>Нет данных для аналитики</p>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <h1 className="logo">☽ Эзотерика-исследователь</h1>
        <nav className="nav">
          <Link href="/" className="nav-link">Главная</Link>
          <Link href="/history" className="nav-link">История</Link>
          <Link href="/analytics" className="nav-link active">Аналитика</Link>
        </nav>
      </header>

      <h2 className="heading">Аналитика исследований</h2>

      <div className="card">
        <h3 className="heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Общая статистика</h3>
        <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)' }}>{analytics.total}</p>
        <p style={{ color: 'var(--text-secondary)' }}>Всего исследований</p>
      </div>

      {analytics.topPatterns.length > 0 && (
        <div className="card">
          <h3 className="heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Популярные паттерны</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {analytics.topPatterns.map((p, i) => (
              <li key={i} style={{ marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: i < analytics.topPatterns.length - 1 ? '1px solid rgba(212,175,55,0.15)' : 'none' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{p.pattern}</span>
                <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>({p.count})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {analytics.themes.length > 0 && (
        <div className="card">
          <h3 className="heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Популярные темы</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {analytics.themes.slice(0, 10).map((t, i) => (
              <li key={i} style={{ marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: i < Math.min(analytics.themes.length, 10) - 1 ? '1px solid rgba(212,175,55,0.15)' : 'none' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{t.topic}</span>
                <span style={{ color: 'var(--text-secondary)', marginLeft: '0.5rem', fontSize: '0.875rem' }}>
                  {new Date(t.date).toLocaleDateString('ru-RU')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {analytics.crossAnalysis && analytics.crossAnalysis.connections.length > 0 && (
        <div className="card">
          <h3 className="heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Межтематические связи</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {analytics.crossAnalysis.connections.map((c, i) => (
              <li key={i} style={{ marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: i < analytics.crossAnalysis!.connections.length - 1 ? '1px solid rgba(212,175,55,0.15)' : 'none' }}>
                <span style={{ color: 'var(--text-primary)' }}>{c.themes.join(' ↔ ')}</span>
                <span style={{ color: 'var(--accent)', marginLeft: '0.5rem', fontSize: '0.875rem' }}>
                  Сила связи: {c.strength}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {analytics.crossAnalysis && analytics.crossAnalysis.insights.length > 0 && (
        <div className="card">
          <h3 className="heading" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Инсайты</h3>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {analytics.crossAnalysis.insights.map((insight, i) => (
              <li key={i} style={{ marginBottom: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                {insight}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
