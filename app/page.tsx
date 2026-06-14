'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim() }),
      });

      if (!response.ok) {
        throw new Error('Не удалось начать исследование');
      }

      const data = await response.json();
      router.push(`/results/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Произошла ошибка');
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1 className="heading">☽ Эзотерика-исследователь</h1>
        <nav className="nav">
          <Link href="/" className="nav-link active">Главная</Link>
          <Link href="/history" className="nav-link">История</Link>
          <Link href="/analytics" className="nav-link">Аналитика</Link>
        </nav>
      </header>

      <main>
        <div className="card">
          <h2 className="heading">Начать новое исследование</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Введите тему для исследования..."
              disabled={loading}
              className="input"
            />
            <button type="submit" disabled={loading || !topic.trim()} className="btn">
              {loading ? 'Исследуем...' : 'Начать исследование'}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </div>

        {loading && (
          <div className="card">
            <div className="pulse-symbol">✦</div>
            <p className="loading-text">Исследуем глубины темы…</p>
          </div>
        )}
      </main>
    </div>
  );
}
