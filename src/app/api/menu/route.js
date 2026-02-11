import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuthorized, readMenu, writeMenu } from '@/lib/data';

export async function GET() {
  const menu = await readMenu();
  return NextResponse.json(menu);
}

export async function POST(request) {
  if (!adminAuthorized(cookies())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await request.json();
  if (!payload.name || !payload.category || Number(payload.price) <= 0) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const menu = await readMenu();
  const item = {
    id: crypto.randomUUID(),
    name: payload.name,
    category: payload.category,
    price: Number(payload.price),
    sales: Number(payload.sales || 0),
    description: payload.description || '',
    image: payload.image || '/images/default-food.svg'
  };

  menu.push(item);
  await writeMenu(menu);
  return NextResponse.json(item, { status: 201 });
}
