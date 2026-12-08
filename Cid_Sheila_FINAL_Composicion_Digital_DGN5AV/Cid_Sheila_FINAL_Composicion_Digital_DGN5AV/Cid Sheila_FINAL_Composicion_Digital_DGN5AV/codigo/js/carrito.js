(() => {
  const CART_KEY = 'feriaRawsonCart';
  const readCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch { return []; }
  };
  const refreshCount = () => {
    const count = readCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
    document.querySelectorAll('[data-cart-count]').forEach((badge) => {
      badge.textContent = count;
      badge.hidden = count < 1;
    });
  };
  document.addEventListener('DOMContentLoaded', refreshCount);
  window.addEventListener('storage', refreshCount);
  window.addEventListener('cart-updated', refreshCount);
  window.feriaCart = {
    key: CART_KEY,
    read: readCart,
    write(items) {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
      window.dispatchEvent(new Event('cart-updated'));
    }
  };
})();
