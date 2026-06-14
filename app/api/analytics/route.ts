import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { getAll } from '../research/storage';

interface CrossAnalysis {
  connections: Array<{ themes: string[]; insight: string }>;
  meta_patterns: string[];
}

export async function GET() {
  try {
    // Единственный источник правды о данных — storage, не прямое чтение файла.
    const research = getAll();

    const total = research.length;
    const themes = research.map(r => ({ theme: r.topic, date: r.createdAt }));

    const patternCounts = new Map<string, number>();
    research.forEach(r => {
      r.patterns.forEach(p => patternCounts.set(p, (patternCounts.get(p) || 0) + 1));
    });
    const topPatterns = Array.from(patternCounts.entries())
      .map(([pattern, count]) => ({ pattern, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    let crossAnalysis: CrossAnalysis | null = null;
    try {
      const crossData = await readFile(join(process.cwd(), 'data', 'cross.json'), 'utf-8');
      crossAnalysis = JSON.parse(crossData);
    } catch {
      crossAnalysis = null; // кросс-анализ ещё не запускался — это нормально
    }

    return NextResponse.json({
      total,
      themes,
      topPatterns,
      // оба написания — на случай, если части UI читают по-разному
      crossAnalysis,
      cross_analysis: crossAnalysis
    });
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { error: 'Failed to load analytics data' },
      { status: 500 }
    );
  }
}
