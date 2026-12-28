// Shopping basket, kept in the visitor's own browser (localStorage). No account, no server.
// Only product ids and quantities are stored: names and prices always come from the current page.
const KEY = 'eridelab-cart';
export const MAX_QTY = 20;
export type Cart = Record<string, number>;

let memory: Cart = {}; // used when the browser blocks storage

export function readCart(): Cart {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return { ...memory };
    const clean: Cart = {};
    for (const [id, n] of Object.entries(JSON.parse(raw) ?? {})) {
      const q = Math.min(MAX_QTY, Math.floor(Number(n)));
      if (q > 0) clean[id] = q;
    }
    return clean;
  } catch {
    return { ...memory };
  }
}

export function writeCart(cart: Cart) {
  memory = { ...cart };
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage blocked: memory only */ }
  updateBadge();
}

export function setQty(id: string, qty: number) {
  const cart = readCart();
  if (qty > 0) cart[id] = Math.min(MAX_QTY, qty);
  else delete cart[id];
  writeCart(cart);
}

/** Shows the number of articles on the basket icon in the header. */
export function updateBadge() {
  const count = Object.values(readCart()).reduce((a, b) => a + b, 0);
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => {
    el.textContent = String(count);
    el.hidden = count === 0;
  });
}
