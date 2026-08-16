const FALLBACK_IMAGE = './assets/placeholder.svg';
const catalogConfig = window.NCLICK_CATALOG || { contact: {}, products: [] };

const state = {
  products: [],
  filters: {
    search: '',
    category: 'all',
  },
};

const catalogGrid = document.querySelector('#catalogGrid');
const searchInput = document.querySelector('#searchInput');
const categoryFilter = document.querySelector('#categoryFilter');
const clearFiltersButton = document.querySelector('#clearFiltersButton');
const resultCount = document.querySelector('#resultCount');
const printButton = document.querySelector('#printButton');
const focusSearchButton = document.querySelector('#focusSearchButton');
const navToggle = document.querySelector('#navToggle');
const primaryNavigation = document.querySelector('#primaryNavigation');

function normaliseText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es');
}

function text(value, fallback = '') {
  return String(value || fallback).trim();
}

function getWhatsappNumber() {
  const number = String(catalogConfig.contact?.whatsappNumber || '').replace(/\D/g, '');
  return /^(?!0+$)\d{7,15}$/.test(number) ? number : '';
}

function loadProducts() {
  state.products = Array.isArray(catalogConfig.products)
    ? catalogConfig.products.filter((product) => product && text(product.name) && text(product.category))
    : [];
}

function getCategories() {
  return [...new Set(state.products.map((product) => text(product.category)))].sort((a, b) =>
    a.localeCompare(b, 'es')
  );
}

function populateCategoryFilter() {
  const selectedCategory = state.filters.category;
  categoryFilter.replaceChildren();

  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = 'Todas';
  categoryFilter.append(allOption);

  getCategories().forEach((category) => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.append(option);
  });

  state.filters.category = getCategories().includes(selectedCategory) ? selectedCategory : 'all';
  categoryFilter.value = state.filters.category;
}

function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  state.filters.search = params.get('q') || '';
  state.filters.category = params.get('categoria') || 'all';
  searchInput.value = state.filters.search;
}

function updateUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete('q');
  url.searchParams.delete('categoria');

  if (state.filters.search) url.searchParams.set('q', state.filters.search);
  if (state.filters.category !== 'all') url.searchParams.set('categoria', state.filters.category);

  window.history.replaceState({}, '', url);
}

function filterProducts() {
  const query = normaliseText(state.filters.search);
  return state.products.filter((product) => {
    const searchable = [product.name, product.description, product.category]
      .map(normaliseText)
      .join(' ');
    const matchesSearch = !query || searchable.includes(query);
    const matchesCategory =
      state.filters.category === 'all' || text(product.category) === state.filters.category;
    return matchesSearch && matchesCategory;
  });
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'card';

  const image = document.createElement('img');
  image.className = 'card__image';
  image.src = text(product.image, FALLBACK_IMAGE);
  image.alt = text(product.name, 'Producto');
  image.loading = 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => {
    image.src = FALLBACK_IMAGE;
  }, { once: true });
  card.append(image);

  const body = document.createElement('div');
  body.className = 'card__body';

  const meta = document.createElement('div');
  meta.className = 'card__meta';

  const category = document.createElement('span');
  category.className = 'badge';
  category.textContent = text(product.category);

  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = text(product.price, 'Consultar precio');
  meta.append(category, price);

  const title = document.createElement('h3');
  title.textContent = text(product.name);

  const description = document.createElement('p');
  description.textContent = text(product.description, 'Próximamente más información.');

  body.append(meta, title, description);

  const whatsappNumber = getWhatsappNumber();
  if (whatsappNumber) {
    const actions = document.createElement('div');
    actions.className = 'card__actions';

    const contactLink = document.createElement('a');
    contactLink.className = 'button button--card';
    contactLink.target = '_blank';
    contactLink.rel = 'noopener noreferrer';
    contactLink.textContent = 'Consultar por WhatsApp';
    contactLink.setAttribute('aria-label', `Consultar ${text(product.name)} por WhatsApp`);
    const message = `Hola, quisiera consultar por el producto: ${text(product.name)}.`;
    contactLink.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    actions.append(contactLink);
    body.append(actions);
  }

  card.append(body);
  return card;
}

function updateResultSummary(products) {
  const total = products.length;
  resultCount.textContent = `${total} ${total === 1 ? 'producto encontrado' : 'productos encontrados'}`;
  clearFiltersButton.hidden = !state.filters.search && state.filters.category === 'all';
}

function renderProducts() {
  const products = filterProducts();
  catalogGrid.replaceChildren();

  if (!products.length) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    const heading = document.createElement('h3');
    heading.textContent = 'No hay productos para mostrar';
    const description = document.createElement('p');
    description.textContent = 'Prueba con otro término de búsqueda o ajusta los filtros.';
    emptyState.append(heading, description);
    catalogGrid.append(emptyState);
  } else {
    const fragment = document.createDocumentFragment();
    products.forEach((product) => fragment.append(createProductCard(product)));
    catalogGrid.append(fragment);
  }

  updateResultSummary(products);
}

function setContactLink(link, href, label) {
  const item = link.closest('[data-contact-item]');
  if (!href) {
    link.hidden = true;
    if (item) item.hidden = true;
    return;
  }

  link.href = href;
  link.hidden = false;
  if (label && link.hasAttribute('data-contact-text')) link.textContent = label;
  if (item) item.hidden = false;
}

function hydrateContactDetails() {
  const contact = catalogConfig.contact || {};
  const whatsappNumber = getWhatsappNumber();
  const links = {
    facebook: text(contact.facebookUrl),
    instagram: text(contact.instagramUrl),
    whatsapp: whatsappNumber ? `https://wa.me/${whatsappNumber}` : '',
    phone: text(contact.phone) ? `tel:${text(contact.phone).replace(/[^+\d]/g, '')}` : '',
    email: text(contact.email) ? `mailto:${text(contact.email)}` : '',
  };

  document.querySelectorAll('[data-contact-link]').forEach((link) => {
    const type = link.dataset.contactLink;
    const label = type === 'phone' ? text(contact.phone) : type === 'email' ? text(contact.email) : '';
    setContactLink(link, links[type], label);
  });

  const hasContactDetails = Object.values(links).some(Boolean);
  const contactEmpty = document.querySelector('.contact-empty');
  if (contactEmpty) contactEmpty.hidden = hasContactDetails;
}

function setNavigationState(isOpen) {
  if (!navToggle || !primaryNavigation) return;
  primaryNavigation.classList.toggle('is-open', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  const label = navToggle.querySelector('.visually-hidden');
  if (label) label.textContent = isOpen ? 'Cerrar menú' : 'Abrir menú';
}

function closeNavigation() {
  setNavigationState(false);
}

function setupEventListeners() {
  searchInput.addEventListener('input', (event) => {
    state.filters.search = event.target.value.trimStart();
    updateUrl();
    renderProducts();
  });

  categoryFilter.addEventListener('change', (event) => {
    state.filters.category = event.target.value;
    updateUrl();
    renderProducts();
  });

  clearFiltersButton.addEventListener('click', () => {
    state.filters.search = '';
    state.filters.category = 'all';
    searchInput.value = '';
    categoryFilter.value = 'all';
    updateUrl();
    renderProducts();
    searchInput.focus();
  });

  printButton.addEventListener('click', () => window.print());
  focusSearchButton.addEventListener('click', () => {
    document.querySelector('#productos').scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => searchInput.focus(), 350);
  });

  navToggle.addEventListener('click', () => {
    setNavigationState(!primaryNavigation.classList.contains('is-open'));
  });

  primaryNavigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNavigation();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNavigation();
  });
}

function init() {
  loadProducts();
  readFiltersFromUrl();
  populateCategoryFilter();
  hydrateContactDetails();
  setupEventListeners();
  renderProducts();

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

init();
