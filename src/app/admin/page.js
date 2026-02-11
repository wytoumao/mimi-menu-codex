'use client';

import { useEffect, useState } from 'react';

const empty = { name: '', category: '肉菜', price: 10, sales: 0, description: '', image: '' };

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState('');

  async function load() {
    const [m, o] = await Promise.all([fetch('/api/menu'), fetch('/api/orders')]);
    const menuData = await m.json();
    if (o.status === 401) {
      setAuthed(false);
      return;
    }
    const orderData = await o.json();
    setAuthed(true);
    setMenu(menuData);
    setOrders(orderData);
  }

  useEffect(() => {
    load();
  }, []);

  async function login() {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    if (!res.ok) return alert('密码错误');
    setPassword('');
    load();
  }

  async function saveItem() {
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/menu/${editingId}` : '/api/menu';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (!res.ok) return alert('保存失败');
    setForm(empty);
    setEditingId('');
    load();
  }

  async function removeItem(id) {
    if (!confirm('确定删除这个菜品？')) return;
    const res = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    if (!res.ok) return alert('删除失败');
    load();
  }

  if (!authed) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 bg-orange-50 p-6">
        <h1 className="text-2xl font-bold text-orange-600">咪咪菜单后台</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="输入后台密码"
          className="w-full rounded-xl border border-orange-200 p-3"
        />
        <button onClick={login} className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-white">
          登录
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl bg-orange-50 p-4">
      <h1 className="mb-4 text-2xl font-bold text-orange-600">咪咪家庭菜单管理后台</h1>

      <section className="mb-6 rounded-2xl bg-white p-4 shadow">
        <h2 className="mb-3 font-semibold">菜品管理（CRUD）</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <input className="rounded border p-2" placeholder="菜名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded border p-2" placeholder="分类" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input className="rounded border p-2" type="number" placeholder="价格" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
          <input className="rounded border p-2" type="number" placeholder="销量" value={form.sales} onChange={(e) => setForm({ ...form, sales: Number(e.target.value) })} />
          <input className="rounded border p-2 md:col-span-2" placeholder="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className="rounded border p-2 md:col-span-2" placeholder="图片URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={saveItem} className="rounded bg-orange-500 px-4 py-2 text-white">
            {editingId ? '更新菜品' : '新增菜品'}
          </button>
          {editingId && (
            <button onClick={() => { setEditingId(''); setForm(empty); }} className="rounded bg-slate-200 px-4 py-2">
              取消编辑
            </button>
          )}
        </div>

        <div className="mt-4 space-y-2">
          {menu.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-xl border bg-orange-50 p-3">
              <div>
                <div className="font-medium">{item.name}（{item.category}）</div>
                <div className="text-sm text-slate-500">🐱{item.price} · 销量 {item.sales}</div>
              </div>
              <div className="flex gap-2 text-sm">
                <button onClick={() => { setEditingId(item.id); setForm(item); }} className="rounded bg-amber-400 px-2 py-1 text-white">编辑</button>
                <button onClick={() => removeItem(item.id)} className="rounded bg-rose-500 px-2 py-1 text-white">删除</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-4 shadow">
        <h2 className="mb-3 font-semibold">订单历史</h2>
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border p-3">
              <div className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString('zh-CN', { hour12: false })}</div>
              <div className="my-1 text-sm">{order.items.map((i) => `${i.name}x${i.count}`).join('，')}</div>
              <div className="text-sm">总价：🐱{order.total}</div>
              <div className="text-sm text-slate-500">备注：{order.note || '无'}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
