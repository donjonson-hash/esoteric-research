'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

interface Evidence {
  fact: string;
  source: string;
}

interface ResearchResult {
  id: string;
  topic: string;
  evidence: Evidence[];
  patterns: string[];
  report: string;
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResult() {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/research/${id}`);
        
        if (!response.ok) {
          if (response.status === 404) {
            setError('Результат исследования не найден');
          } else {
            setError('Ошибка при загрузке результатов');
          }
          return;
        }
        
        const data = await response.json();
        setResult(data);
      } catch (err) {
        setError('Ошибка сети при загрузке результатов');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchResult();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Загрузка результатов...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/" className="text-blue-600 hover:underline">
            Вернуться на главную
          </Link>
        </div>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Новое исследование
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2">Результаты исследования</h1>
        <p className="text-gray-600 mb-8">Тема: {result.topic}</p>

        {/* Секция 1: Доказательная база */}
        <section className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-semibold mb-4">Доказательная база</h2>
          {result.evidence.length > 0 ? (
            <ul className="space-y-4">
              {result.evidence.map((item, index) => (
                <li key={index} className="border-l-4 border-blue-500 pl-4">
                  <p className="font-medium mb-1">{item.fact}</p>
                  <p className="text-sm text-gray-600">Источник: {item.source}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Доказательная база не найдена</p>
          )}
        </section>

        {/* Секция 2: Закономерности */}
        <section className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-semibold mb-4">Закономерности</h2>
          {result.patterns.length > 0 ? (
            <ul className="space-y-2">
              {result.patterns.map((pattern, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  <span>{pattern}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">Закономерности не обнаружены</p>
          )}
        </section>

        {/* Секция 3: Отчёт */}
        <section className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-semibold mb-4">Исследовательский отчёт</h2>
          <div className="prose max-w-none">
            <p className="whitespace-pre-wrap text-gray-700">{result.report}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
