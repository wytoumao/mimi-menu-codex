import { NextResponse } from 'next/server';
import { readMenu, readOrders, writeOrders } from '@/lib/data';

async function sendDiscordWebhook(order) {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return;

  const lines = order.items.map((item) => `- ${item.name} x ${item.count} = 🐱${item.price * item.count}`);
  const content = [
    '🐱 **新订单**',
    ...lines,
    `总价：🐱${order.total}`,
    `备注：${order.note || '无'}`,
    `时间：${new Date(order.createdAt).toLocaleString('zh-CN', { hour12: false })}`
  ].join('\n');

  await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content })
  });
}

export async function POST(request) {
  const payload = await request.json();
  const menu = await readMenu();

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    return NextResponse.json({ error: 'Empty cart' }, { status: 400 });
  }

  const normalizedItems = payload.items
    .map((entry) => {
      const item = menu.find((m) => m.id === entry.id);
      if (!item || Number(entry.count) <= 0) return null;
      return {
        id: item.id,
        name: item.name,
        count: Number(entry.count),
        price: item.price
      };
    })
    .filter(Boolean);

  if (!normalizedItems.length) {
    return NextResponse.json({ error: 'No valid items' }, { status: 400 });
  }

  const total = normalizedItems.reduce((sum, item) => sum + item.price * item.count, 0);
  const order = {
    id: crypto.randomUUID(),
    items: normalizedItems,
    total,
    note: payload.note || '',
    createdAt: new Date().toISOString()
  };

  const orders = await readOrders();
  orders.unshift(order);
  await writeOrders(orders);

  await sendDiscordWebhook(order);

  return NextResponse.json({ ok: true, order });
}
