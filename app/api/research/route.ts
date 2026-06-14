import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getAll, save, type ResearchResult } from './storage';

// Снимает markdown-ограждения ```json ... ``` с ответа LLM перед парсингом.
function stripFences(s: string): string {
  return s.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
}

// Список всех исследований (сводка) — для страницы /history.
export async function GET() {
  try {
    const results = getAll();
    const summary = results.map(r => ({
      id: r.id,
      topic: r.topic,
      createdAt: r.createdAt,
      factsCount: r.evidence.length
    }));
    return NextResponse.json(summary);
  } catch (error) {
    console.error('Failed to get research list:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve research list' },
      { status: 500 }
    );
  }
}

// Запуск исследования: вызов LLM, разбор строгого JSON, сохранение на диск.
export async function POST(request: Request) {
  try {
    const { topic } = await request.json();
    if (!topic || typeof topic !== 'string') {
      return NextResponse.json(
        { error: 'Topic is required and must be a string' },
        { status: 400 }
      );
    }

    const LLM_BASE_URL = process.env.LLM_BASE_URL;
    const LLM_API_KEY = process.env.LLM_API_KEY;
    const LLM_MODEL = process.env.LLM_MODEL;
    if (!LLM_BASE_URL || !LLM_API_KEY || !LLM_MODEL) {
      return NextResponse.json(
        { error: 'LLM configuration is missing (LLM_BASE_URL, LLM_API_KEY, or LLM_MODEL)' },
        { status: 502 }
      );
    }

    const response = await fetch(`${LLM_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LLM_API_KEY}`
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [
          {
            role: 'system',
            content: 'Отвечай строго на русском языке: все факты, закономерности и отчёт — по-русски. Названия источников (книг, журналов) оставляй на языке оригинала. Отвечай ТОЛЬКО валидным JSON без пояснений и без markdown-ограждений.'
          },
          {
            role: 'user',
            content: `Проведи исследование эзотерической темы: "${topic}".
Верни строго один JSON-объект вида:
{"evidence":[{"fact":"...","source":"..."}],"patterns":["..."],"report":"..."}
Требования: evidence — 4-6 проверяемых фактов с реальными источниками (автор, название, издательство/журнал, год); patterns — 5-8 закономерностей; report — связный исследовательский отчёт от 400 слов с историческим контекстом и критическим научным взглядом.`
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `LLM API error: ${response.status} ${response.statusText} - ${errorText}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: 'LLM response missing content' },
        { status: 502 }
      );
    }

    let parsed: { evidence?: unknown; patterns?: unknown; report?: unknown };
    try {
      parsed = JSON.parse(stripFences(content));
    } catch (parseError) {
      return NextResponse.json(
        { error: `Failed to parse LLM response as JSON: ${parseError instanceof Error ? parseError.message : 'Unknown error'}` },
        { status: 502 }
      );
    }

    if (!Array.isArray(parsed.evidence) || !Array.isArray(parsed.patterns) || typeof parsed.report !== 'string') {
      return NextResponse.json(
        { error: 'LLM response missing required fields (evidence, patterns, or report)' },
        { status: 502 }
      );
    }

    const result: ResearchResult = {
      id: randomUUID(),
      topic,
      evidence: parsed.evidence as Array<{ fact: string; source: string }>,
      patterns: parsed.patterns as string[],
      report: parsed.report,
      createdAt: new Date()
    };
    save(result);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Research request failed:', error);
    return NextResponse.json(
      { error: `Request failed: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 502 }
    );
  }
}
