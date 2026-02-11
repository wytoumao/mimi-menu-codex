'use client';

import { useEffect, useMemo, useState } from 'react';

const defaultCats = ['肉菜', '素菜', '主食', '水果', '糖水'];

export default function OrderPage() {
  const [menu, setMenu] = useState([]);
  const [activeCategory, setActiveCategory] = useState('肉菜');
  const [cart, setCart] = useState({});
  const [note, setNote] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch('/api/menu')
      .then((res) => res.json())
      .then((data) => {
        setMenu(data || []);
        if (data?.length) setActiveCategory(data[0].category);
      });
  }, []);

  const categories = useMemo(() => {
    const fromMenu = [...new Set(menu.map((i) => i.category))];
    return [...new Set([...defaultCats, ...fromMenu])];
  }, [menu]);

  const list = menu.filter((i) => i.category === activeCategory);

  const cartList = menu
    .map((item) => ({ ...item, count: cart[item.id] || 0 }))
    .filter((item) => item.count > 0);

  const totalCount = cartList.reduce((sum, item) => sum + item.count, 0);
  const totalPrice = cartList.reduce((sum, item) => sum + item.count * item.price, 0);

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const sub = (id) =>
    setCart((c) => {
      const next = { ...c, [id]: Math.max((c[id] || 0) - 1, 0) };
      if (!next[id]) delete next[id];
      return next;
    });

  async function placeOrder() {
    setSending(true);
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cartList.map((i) => ({ id: i.id, count: i.count })),
        note
      })
    });
    setSending(false);

    if (res.ok) {
      alert('下单成功！咪咪已收到🐱');
      setCart({});
      setNote('');
      setShowCheckout(false);
      return;
    }

    const err = await res.json();
    alert(err.error || '下单失败');
  }

  return (
    <main className="mx-auto h-screen max-w-md overflow-hidden bg-orange-100 shadow-xl">
      <header className="relative h-40 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=900&q=80"
          alt="店铺头图"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
        <h1 className="absolute bottom-4 left-4 text-2xl font-bold text-white">咪咪家庭菜单</h1>
      </header>

      <section className="flex h-[calc(100vh-10rem-5rem)]">
        <aside className="w-24 overflow-y-auto bg-orange-50 p-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`mb-2 w-full rounded-xl px-2 py-3 text-sm font-medium ${
                cat === activeCategory ? 'bg-orange-400 text-white shadow' : 'bg-white text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </aside>

        <div className="flex-1 overflow-y-auto p-3">
          {list.map((item) => (
            <div key={item.id} className="mb-3 rounded-2xl bg-white p-3 shadow-sm">
              <img src={item.image} alt={item.name} className="mb-2 h-24 w-full rounded-xl object-cover" />
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-xs text-slate-500">{item.description || '咪咪推荐'}</p>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <div className="font-bold text-orange-600">🐱 {item.price}</div>
                  <div className="text-xs text-slate-400">销量 {item.sales}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => sub(item.id)} className="h-7 w-7 rounded-full bg-orange-200">
                    -
                  </button>
                  <span className="min-w-5 text-center">{cart[item.id] || 0}</span>
                  <button onClick={() => add(item.id)} className="h-7 w-7 rounded-full bg-orange-400 text-white">
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="fixed bottom-0 left-1/2 flex w-full max-w-md -translate-x-1/2 items-center justify-between bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-3 text-white shadow-lg">
        <button onClick={() => setShowCheckout(true)} className="text-left">
          <div className="text-sm">购物车 {totalCount} 份</div>
          <div className="font-semibold">合计 🐱 {totalPrice}</div>
        </button>
        <button
          onClick={() => setShowCheckout(true)}
          disabled={!totalCount}
          className="rounded-full bg-white px-4 py-2 font-semibold text-orange-600 disabled:opacity-50"
        >
          去下单
        </button>
      </footer>

      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40">
          <div className="max-h-[75vh] w-full rounded-t-3xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">确认订单</h2>
              <button onClick={() => setShowCheckout(false)} className="text-slate-500">
                关闭
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {cartList.map((item) => (
                <div key={item.id} className="mb-2 flex justify-between text-sm">
                  <span>
                    {item.name} x {item.count}
                  </span>
                  <span>🐱 {item.price * item.count}</span>
                </div>
              ))}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="给咪咪留个备注吧~"
              className="mt-3 h-20 w-full rounded-xl border border-orange-200 p-2 text-sm outline-none focus:border-orange-400"
            />
            <button
              onClick={placeOrder}
              disabled={!cartList.length || sending}
              className="mt-4 w-full rounded-xl bg-orange-500 py-3 font-semibold text-white disabled:opacity-60"
            >
              {sending ? '提交中...' : `提交订单（🐱 ${totalPrice}）`}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
