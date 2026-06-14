import fs from 'fs';
import path from 'path';

export interface ResearchResult {
  id: string;
  topic: string;
  evidence: Array<{ fact: string; source: string }>;
  patterns: string[];
  report: string;
  createdAt: Date;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'research.json');

function loadFromFile(): Map<string, ResearchResult> {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return new Map();
    }
    const content = fs.readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(content);
    return new Map(Object.entries(data).map(([id, result]: [string, any]) => [
      id,
      { ...result, createdAt: new Date(result.createdAt) }
    ]));
  } catch (error) {
    console.error('Failed to load research data:', error);
    return new Map();
  }
}

function saveToFile(data: Map<string, ResearchResult>): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const obj = Object.fromEntries(data);
    const tempFile = DATA_FILE + '.tmp';
    fs.writeFileSync(tempFile, JSON.stringify(obj, null, 2), 'utf-8');
    fs.renameSync(tempFile, DATA_FILE);
  } catch (error) {
    console.error('Failed to save research data:', error);
    throw error;
  }
}

export function getAll(): ResearchResult[] {
  const data = loadFromFile();
  return Array.from(data.values());
}

export function getById(id: string): ResearchResult | undefined {
  const data = loadFromFile();
  return data.get(id);
}

export function save(result: ResearchResult): void {
  const data = loadFromFile();
  data.set(result.id, result);
  saveToFile(data);
}

export function deleteById(id: string): boolean {
  const data = loadFromFile();
  const existed = data.delete(id);
  if (existed) {
    saveToFile(data);
  }
  return existed;
}
