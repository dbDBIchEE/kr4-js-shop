import { products } from './data.js';
import { addToCart } from './cart.js';

const state = {
  query: '',
  category: 'all',
  sort: 'default'
};

const container = document.querySelector('[data-products-container]');
const searchInput = document.querySelector('[data-search]');
const categorySelect = document.querySelector('[data-filter-category]');
const sortSelect = document.querySelector('[data-sort]');
const messageElement = document.getElementById('catalog-message');

function createProductCard(product) {
  const article = document.createElement('article');
  const cartBtn = document.createElement('button');
  const btn = document.createElement('button');

  if (product.discountPercent > 0) {
    article.classList.add('product-card--discount');
  }

  const img = document.createElement('img');
  img.src = product.image;
  img.alt = product.title;
  img.width = 200;
  img.loading = 'lazy';
  article.append(img);

  if (product.discountPercent > 0) {
    const badge = document.createElement('span');
    badge.classList.add('product-card__badge');
    badge.textContent = 'Скидка';
    article.append(badge);
  }

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  title.textContent = product.title;
  article.append(title);

  const desc = document.createElement('p');
  desc.classList.add('product-card__description');
  desc.textContent = product.description;
  article.append(desc);

  const price = document.createElement('p');
  price.classList.add('product-card__price');
  
  if (product.discountPercent > 0 && product.oldPrice) {
    const s = document.createElement('s');
    s.textContent = `${product.oldPrice} руб. `;
    price.append(s);
  }
  price.append(`${product.price} руб.`);
  article.append(price);

  
  btn.classList.add('button', 'button--primary', 'product-card__button');
  btn.type = 'button';
  btn.textContent = 'Заказать';
  btn.dataset.product = product.title;
  btn.dataset.price = product.price;
  btn.dataset.modalOpen = 'callback-modal';

  cartBtn.classList.add('button', 'button--secondary', 'product-card__button');
  cartBtn.type = 'button';
  cartBtn.textContent = 'В корзину';
  cartBtn.addEventListener('click', () => addToCart(product.id));
  article.classList.add('product-card');

  const actions = document.createElement('div');
  actions.classList.add('product-card__actions');
  actions.append(btn, cartBtn);
  article.append(actions);

  if (!product.isAvailable) {
    btn.disabled = true;
    cartBtn.disabled = true;
    btn.textContent = 'Нет в наличии';
    cartBtn.textContent = 'Нет в наличии';
    article.classList.add('product-card--out-of-stock');
  }

  return article;
}

function searchProducts(items, query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery === '') return items;
  
  return items.filter(p => 
    p.title.toLowerCase().includes(normalizedQuery) || 
    p.description.toLowerCase().includes(normalizedQuery)
  );
}

function filterProducts(items, category) {
  if (category === 'all') return items;
  return items.filter(p => p.category === category);
}

function sortProducts(items, sortType) {
  const copy = [...items];
  if (sortType === 'price-asc') {
    return copy.sort((a, b) => a.price - b.price);
  } else if (sortType === 'price-desc') {
    return copy.sort((a, b) => b.price - a.price);
  }
  return copy; 
}

function renderCatalog() {
  if (!container) return;

  let filtered = products;

  filtered = searchProducts(filtered, state.query);

  filtered = filterProducts(filtered, state.category);

  filtered = sortProducts(filtered, state.sort);

  container.replaceChildren(); 

  if (filtered.length === 0) {
    if (messageElement) messageElement.textContent = '';

    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'catalog-empty';

    const emptyText = document.createElement('p');
    emptyText.textContent = 'Товары не найдены.';

    const resetBtn = document.createElement('button');
    resetBtn.className = 'button button--secondary';
    resetBtn.textContent = 'Сбросить фильтры';

    resetBtn.addEventListener('click', () => {
      state.query = '';
      state.category = 'all';
      state.sort = 'default';
      searchInput.value = '';
      categorySelect.value = 'all';
      sortSelect.value = 'default';
      renderCatalog();
    });

    emptyDiv.append(emptyText, resetBtn);
    container.append(emptyDiv);
    
    return;
  } else {
    if (messageElement) messageElement.textContent = `Найдено товаров: ${filtered.length}`;
  }
}

export function initCatalog() {
  if (!container) return;

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.query = e.target.value.trim();
      renderCatalog();
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener('change', (e) => {
      state.category = e.target.value;
      renderCatalog();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });
  }

  renderCatalog();
}