import { products } from './data.js';

function getCartItems() {
  try {
    const data = JSON.parse(localStorage.getItem('cart'));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}
let cart = getCartItems();
let discount = 0;

const drawer    = document.getElementById('cart-drawer');
const overlay   = document.getElementById('cart-overlay');
const closeBtn  = document.getElementById('cart-close');
const toggleBtn = document.getElementById('cart-toggle');
const container = document.getElementById('cart-items');
const summary   = document.getElementById('cart-summary');
const emptyMsg  = document.getElementById('cart-empty-message');
const totalEl   = document.getElementById('cart-total');


export function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  updateCartUI();

  if (drawer) {
    drawer.hidden = false;
    renderCart(); 
    document.getElementById('cart-close')?.focus();
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

export const calculateCartTotal = (cart) => cart.reduce((sum, item) => {
  const p = products.find(x => x.id === item.id);
  return p ? sum + p.price * item.quantity : sum;
}, 0);

export function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

export function updateCartCount() {
  const countElements = document.querySelectorAll('#cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  countElements.forEach(el => el.textContent = totalItems);
}

function renderCart() {
  if (!container) return;

  container.replaceChildren();

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.hidden = false;
    if (summary) summary.hidden = true;
    return;
  }

  if (emptyMsg) emptyMsg.hidden = true;
  if (summary) summary.hidden = false;
  const totalPrice = calculateCartTotal(cart);

  cart.forEach(cartItem => {
    const product = products.find(p => p.id === cartItem.id);
    if (!product) return;

    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';
    
    const info = document.createElement('div');
    info.className = 'cart-item__info';
    
    const title = document.createElement('h4');
    title.textContent = product.title;
    
    const price = document.createElement('p');
    price.textContent = `${product.price} руб. x ${cartItem.quantity} шт.`;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'cart-item__remove';
    removeBtn.textContent = '×';
    removeBtn.title = 'Удалить';
    removeBtn.addEventListener('click', () => {
      cart = cart.filter(item => item.id !== product.id);
      saveCart();
      updateCartUI();
    });

    info.append(title, price);
    itemDiv.append(info, removeBtn);
    container.append(itemDiv);
  });

  const finalPrice = Math.round(totalPrice - (totalPrice * discount));

  if (totalEl) {
    totalEl.textContent = finalPrice;
  }
}

function updateCartUI() {
  updateCartCount();
  renderCart();
}
export function initCartPage() {
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    drawer.hidden = false;
    renderCart();
    const closeBtn = document.getElementById('cart-close');
    if (closeBtn) closeBtn.focus();
  });

  const closeCart = () => drawer.hidden = true;
  closeBtn?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) closeCart();
  });

    document.getElementById('checkout-btn')?.addEventListener('click', () => {
        drawer.hidden = true;

        const productInput = document.getElementById('selected-product');
        if (productInput) productInput.value = ''; 
    });

  const applyPromoBtn = document.getElementById('apply-promo-btn');
  const promoInput = document.getElementById('promo-input');
  const promoMsg = document.getElementById('promo-message');

  if (applyPromoBtn) {
    applyPromoBtn.addEventListener('click', () => {
      const val = promoInput.value.trim().toUpperCase();
      
      if (val === 'SPORT10') {
        discount = 0.1;
        promoMsg.textContent = 'Промокод применён! Скидка 10%';
        promoMsg.style.color = 'var(--color-success)';
        promoMsg.hidden = false;
      } else {
        discount = 0;
        promoMsg.textContent = 'Неверный промокод';
        promoMsg.style.color = 'var(--color-danger)';
        promoMsg.hidden = false;
      }
      renderCart();
    });
  }

  updateCartUI();
}