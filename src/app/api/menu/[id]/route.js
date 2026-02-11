import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuthorized, readMenu, writeMenu } from '@/lib/data';

function ensureAuth() {
  if (!adminAuthorized(cookies())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export async function PUT(request, { params }) {
  const authErr = ensureAuth();
  if (authErr) return authErr;

  const payload = await request.json();
  const menu = await readMenu();
  const idx = menu.findIndex((item) => item.id === params.id);
  if (idx === -1) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  menu[idx] = {
    ...menu[idx],
    ...payload,
    price: Number(payload.price ?? menu[idx].price),
    sales: Number(payload.sales ?? menu[idx].sales)
  };

  await writeMenu(menu);
  return NextResponse.json(menu[idx]);
}

export async function DELETE(_request, { params }) {
  const authErr = ensureAuth();
  if (authErr) return authErr;

  const menu = await readMenu();
  const filtered = menu.filter((item) => item.id !== params.id);
  if (filtered.length === menu.length) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  await writeMenu(filtered);
  return NextResponse.json({ ok: true });
}
