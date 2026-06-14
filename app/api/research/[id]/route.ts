import { NextResponse } from 'next/server';
import { getById, deleteById } from '../storage';

// Полный результат исследования — для страницы /results/[id].
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const result = getById(params.id);
    if (!result) {
      return NextResponse.json({ error: 'Research not found' }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to get research:', error);
    return NextResponse.json({ error: 'Failed to retrieve research' }, { status: 500 });
  }
}

// Удаление исследования — для страницы /history.
export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const existed = deleteById(params.id);
    if (!existed) {
      return NextResponse.json({ error: 'Research not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete research:', error);
    return NextResponse.json({ error: 'Failed to delete research' }, { status: 500 });
  }
}
