import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuthorized, readOrders } from '@/lib/data';

export async function GET() {
  if (!adminAuthorized(cookies())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const orders = await readOrders();
  return NextResponse.json(orders);
}
