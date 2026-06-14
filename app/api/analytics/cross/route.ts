import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

interface ResearchResult {
  id: string;
  topic: string;
  evidence: Array<{ fact: string; source: string }>;
  patterns: string[];
  createdAt: string;
}

interface CrossAnalysisResult {
  connections: Array<{
    themes: string[];
    insight: string;
  }>;
  meta_patterns: string[];
}

export async function POST() {
  try {
    const dataPath = path.join(process.cwd(), 'data', 'research.json');
    const crossPath = path.join(process.cwd(), 'data', 'cross.json');

    // Читаем все исследования
    let researches: ResearchResult[] = [];
    try {
      const content = await fs.readFile(dataPath, 'utf-8');
      researches = JSON.parse(content);
    } catch (error) {
      researches = [];
    }

    // Проверяем минимальное количество исследований
    if (researches.length < 2) {
      return NextResponse.json(
        { error: 'Необходимо минимум 2 исследования для кросс-анализа' },
        { status: 400 }
      );
    }

    // Извлекаем темы и закономерности
    const themes = researches.map(r => r.topic);
    const allPatterns = researches.flatMap(r => r.patterns);

    // Формируем промпт для LLM
    const prompt = `Проанализируй следующие темы исследований и найденные закономерности. Найди сквозные связи между разными темами и мета-паттерны.

Темы исследований:
${themes.map((t, i) => `${i + 1}. ${t}`).join('\n')}

Закономерности по всем исследованиям:
${allPatterns.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Верни строго JSON в формате:
{
  "connections": [
    {
      "themes": ["тема1", "тема2"],
      "insight": "описание связи между темами"
    }
  ],
  "meta_patterns": ["общий паттерн 1", "общий паттерн 2"]
}`;

    // Вызываем LLM
    const LLM_BASE_URL = process.env.LLM_BASE_URL;
    const LLM_API_KEY = process.env.LLM_API_KEY;
    const LLM_MODEL = process.env.LLM_MODEL || 'gpt-4';

    if (!LLM_BASE_URL || !LLM_API_KEY) {
      return NextResponse.json(
        { error: 'LLM не настроен (отсутствуют LLM_BASE_URL или LLM_API_KEY)' },
        { status: 500 }
      );
    }

    const response = await fetch(`${LLM_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [
          {
            role: 'system',
            content: 'Ты — аналитик эзотерических исследований. Отвечай строго на русском языке. Возвращай только валидный JSON без дополнительных пояснений.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('LLM error:', errorText);
      return NextResponse.json(
        { error: 'Ошибка при обращении к LLM' },
        { status: 500 }
      );
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content || '{}';

    // Очистка markdown-ограждений
    content = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

    // Парсим JSON
    let result: CrossAnalysisResult;
    try {
      result = JSON.parse(content);
    } catch (parseError) {
      console.error('JSON parse error:', parseError, 'Content:', content);
      return NextResponse.json(
        { error: 'Не удалось распарсить ответ LLM' },
        { status: 500 }
      );
    }

    // Валидация структуры
    if (!result.connections || !Array.isArray(result.connections) ||
        !result.meta_patterns || !Array.isArray(result.meta_patterns)) {
      return NextResponse.json(
        { error: 'Некорректная структура ответа LLM' },
        { status: 500 }
      );
    }

    // Сохраняем результат в data/cross.json
    await fs.mkdir(path.dirname(crossPath), { recursive: true });
    await fs.writeFile(crossPath, JSON.stringify(result, null, 2), 'utf-8');

    return NextResponse.json(result);
  } catch (error) {
    console.error('Cross-analysis error:', error);
    return NextResponse.json(
      { error: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}
