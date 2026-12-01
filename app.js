(function () {
  const CART_KEY = 'mshc_cart_v1';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartUI();
  }

  function addToCart(sku, size = 'UK 8', qty = 1) {
    const product = window.MSHC_PRODUCTS.find((p) => p.sku === sku);
    if (!product) return;
    const cart = getCart();
    const existing = cart.find((item) => item.sku === sku && item.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({
        sku: product.sku,
        name: product.name,
        price: product.price,
        image: product.image,
        color: product.color,
        size,
        qty
      });
    }
    saveCart(cart);
    openCartDrawer();
    showToast('Added to shopping bag');
  }

  function updateQty(sku, size, delta) {
    const cart = getCart();
    const idx = cart.findIndex((i) => i.sku === sku && i.size === size);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function formatUSD(amount) {
    return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function showToast(msg) {
    let el = document.getElementById('mshc-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mshc-toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function renderHeader() {
    const path = window.location.pathname;
    const isActive = (target) => {
      if (target === '/' && (path === '/' || path === '/index.html')) return 'active';
      return path.includes(target.replace('/', '')) && target !== '/' ? 'active' : '';
    };

    const headerMount = document.getElementById('site-header-mount');
    if (!headerMount) return;

    headerMount.innerHTML = `
      <div class="announcement-bar">
        Complimentary Tracked International Delivery on Orders Over $250 USD &nbsp;&middot;&nbsp; Individually Inspected &amp; Boutique Packaged
      </div>
      <header class="site-header">
        <div class="header-inner">
          <button class="icon-btn mobile-menu-btn" id="mobile-menu-toggle" aria-label="Toggle Menu">&#9776;</button>
          <a href="/" class="brand-logo">
            <span class="brand-logo-main">Midnight Silhouette</span>
            <span class="brand-logo-sub">Haute Couture &middot; United Kingdom</span>
          </a>
          <nav>
            <ul class="nav-links" id="main-nav">
              <li><a href="/collections" class="${isActive('/collections')}">Shop All</a></li>
              <li><a href="/collections?cat=dresses">Evening Dresses</a></li>
              <li><a href="/collections?cat=outerwear">Outerwear</a></li>
              <li><a href="/collections?cat=separates">Separates</a></li>
              <li><a href="/atelier" class="${isActive('/atelier')}">Our Atelier</a></li>
              <li><a href="/contact" class="${isActive('/contact')}">Contact</a></li>
            </ul>
          </nav>
          <div class="header-actions">
            <button class="icon-btn" id="open-search-btn" aria-label="Search">Search</button>
            <button class="icon-btn" id="open-cart-btn" aria-label="Shopping Bag">
              Bag <span class="cart-count" id="header-cart-count">0</span>
            </button>
          </div>
        </div>
      </header>
    `;

    document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
      document.getElementById('main-nav')?.classList.toggle('mobile-open');
    });
    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('open-search-btn')?.addEventListener('click', openSearchModal);
  }

  function renderFooter() {
    const footerMount = document.getElementById('site-footer-mount');
    if (!footerMount) return;
    const c = window.MSHC_COMPANY;

    footerMount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand-logo-main" style="color:#fff;margin-bottom:14px;">Midnight Silhouette</div>
              <p class="footer-text">
                Contemporary luxury womenswear, structured tailoring, and evening occasion pieces. Every garment is individually inspected, steamed, and dispatched in protective boutique packaging.
              </p>
            </div>
            <div>
              <div class="footer-heading">Collections</div>
              <ul class="footer-links">
                <li><a href="/collections">Shop All Pieces</a></li>
                <li><a href="/collections?cat=dresses">Evening &amp; Occasion Dresses</a></li>
                <li><a href="/collections?cat=outerwear">Tailored Outerwear &amp; Blazers</a></li>
                <li><a href="/collections?cat=separates">Silk &amp; Satin Separates</a></li>
                <li><a href="/collections?cat=trousers">Trousers &amp; Jumpsuits</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-heading">Client Services &amp; Policies</div>
              <ul class="footer-links">
                <li><a href="/atelier">Our Atelier &amp; Quality Standard</a></li>
                <li><a href="/contact">Contact &amp; Bespoke Sizing</a></li>
                <li><a href="/shipping">Shipping &amp; Delivery Policy</a></li>
                <li><a href="/returns">Return &amp; Refund Policy</a></li>
                <li><a href="/privacy">Privacy Policy (UK GDPR)</a></li>
                <li><a href="/terms">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-heading">Registered Company</div>
              <p class="footer-text">
                <strong>${c.name}</strong><br />
                Company No. ${c.companyNumber}<br />
                Registered in England &amp; Wales<br />
                ${c.address}<br />
                Email: <a href="mailto:${c.email}" style="color:#fff;text-decoration:underline;">${c.email}</a>
              </p>
            </div>
          </div>
          <div class="footer-bottom">
            <div>&copy; 2026 ${c.name}. All rights reserved. Prices listed in USD.</div>
            <div class="payment-badges">
              <span class="payment-pill">PayPal</span>
              <span class="payment-pill">Visa</span>
              <span class="payment-pill">Mastercard</span>
              <span class="payment-pill">Amex</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function renderOverlays() {
    if (document.getElementById('mshc-overlays')) return;
    const wrap = document.createElement('div');
    wrap.id = 'mshc-overlays';
    wrap.innerHTML = `
      <div class="drawer-backdrop" id="drawer-backdrop"></div>
      <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping Bag">
        <div class="drawer-header">
          <h3>Shopping Bag</h3>
          <button class="icon-btn" id="close-cart-btn">Close &times;</button>
        </div>
        <div class="drawer-body" id="cart-drawer-items"></div>
        <div class="drawer-footer">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:14px;">
            <span>Subtotal</span>
            <strong id="cart-drawer-subtotal">$0.00</strong>
          </div>
          <p style="font-size:12px;color:var(--muted);margin-bottom:16px;">
            Tracked international delivery calculated at checkout. All prices in USD.
          </p>
          <a href="/checkout" class="btn btn-primary btn-block">Proceed to Checkout</a>
        </div>
      </aside>

      <div class="modal-box" id="search-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
          <h3 style="font-family:var(--font-serif);font-size:26px;font-weight:400;">Search Collection</h3>
          <button class="icon-btn" id="close-search-btn">Close &times;</button>
        </div>
        <input type="text" id="search-input" placeholder="Search dresses, blazers, silk, SKU..." style="width:100%;padding:12px 14px;border:1px solid var(--border);font-size:14px;margin-bottom:16px;" />
        <div id="search-results" style="display:flex;flex-direction:column;gap:12px;"></div>
      </div>

      <div class="modal-box" id="size-guide-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-family:var(--font-serif);font-size:26px;font-weight:400;">International Size Guide</h3>
          <button class="icon-btn" id="close-size-btn">Close &times;</button>
        </div>
        <p style="font-size:13px;color:var(--muted);">Measurements below represent body measurements in centimetres (cm). For bespoke sizing advice, email support@midnightsilhouette.co.uk.</p>
        <table class="size-table">
          <thead>
            <tr><th>UK</th><th>US</th><th>EU</th><th>Bust (cm)</th><th>Waist (cm)</th><th>Hips (cm)</th></tr>
          </thead>
          <tbody>
            <tr><td>UK 6</td><td>US 2</td><td>EU 34</td><td>80–83</td><td>62–65</td><td>88–91</td></tr>
            <tr><td>UK 8</td><td>US 4</td><td>EU 36</td><td>84–87</td><td>66–69</td><td>92–95</td></tr>
            <tr><td>UK 10</td><td>US 6</td><td>EU 38</td><td>88–91</td><td>70–73</td><td>96–99</td></tr>
            <tr><td>UK 12</td><td>US 8</td><td>EU 40</td><td>92–96</td><td>74–78</td><td>100–104</td></tr>
            <tr><td>UK 14</td><td>US 10</td><td>EU 42</td><td>97–101</td><td>79–83</td><td>105–109</td></tr>
          </tbody>
        </table>
      </div>
    `;
    document.body.appendChild(wrap);

    document.getElementById('drawer-backdrop').addEventListener('click', closeAllOverlays);
    document.getElementById('close-cart-btn').addEventListener('click', closeAllOverlays);
    document.getElementById('close-search-btn').addEventListener('click', closeAllOverlays);
    document.getElementById('close-size-btn').addEventListener('click', closeAllOverlays);

    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      const resultsEl = document.getElementById('search-results');
      if (!q) {
        resultsEl.innerHTML = '<p style="font-size:13px;color:var(--muted);">Type a garment name, fabric, or SKU to explore our catalog.</p>';
        return;
      }
      const matches = window.MSHC_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      );
      if (!matches.length) {
        resultsEl.innerHTML = '<p style="font-size:13px;color:var(--muted);">No matching pieces found.</p>';
        return;
      }
      resultsEl.innerHTML = matches
        .slice(0, 6)
        .map(
          (p) => `
          <a href="/product?sku=${p.sku}" style="display:flex;gap:14px;align-items:center;padding:8px;border:1px solid var(--border);">
            <img src="${p.image}" alt="${p.name}" style="width:52px;height:68px;object-fit:cover;" />
            <div>
              <div style="font-family:var(--font-serif);font-size:17px;">${p.name}</div>
              <div style="font-size:12px;color:var(--muted);">${p.sku} &middot; ${formatUSD(p.price)} USD</div>
            </div>
          </a>
        `
        )
        .join('');
    });
  }

  function closeAllOverlays() {
    document.getElementById('drawer-backdrop')?.classList.remove('open');
    document.getElementById('cart-drawer')?.classList.remove('open');
    document.getElementById('search-modal')?.classList.remove('open');
    document.getElementById('size-guide-modal')?.classList.remove('open');
  }

  function openCartDrawer() {
    closeAllOverlays();
    updateCartUI();
    document.getElementById('drawer-backdrop')?.classList.add('open');
    document.getElementById('cart-drawer')?.classList.add('open');
  }

  function openSearchModal() {
    closeAllOverlays();
    document.getElementById('drawer-backdrop')?.classList.add('open');
    document.getElementById('search-modal')?.classList.add('open');
    setTimeout(() => document.getElementById('search-input')?.focus(), 100);
  }

  function openSizeGuide() {
    closeAllOverlays();
    document.getElementById('drawer-backdrop')?.classList.add('open');
    document.getElementById('size-guide-modal')?.classList.add('open');
  }

  function updateCartUI() {
    const cart = getCart();
    const totalCount = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

    const badge = document.getElementById('header-cart-count');
    if (badge) badge.textContent = String(totalCount);

    const subEl = document.getElementById('cart-drawer-subtotal');
    if (subEl) subEl.textContent = formatUSD(subtotal) + ' USD';

    const listEl = document.getElementById('cart-drawer-items');
    if (!listEl) return;

    if (!cart.length) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:48px 12px;color:var(--muted);">
          <p style="margin-bottom:18px;font-size:14px;">Your shopping bag is currently empty.</p>
          <a href="/collections" class="btn btn-outline btn-sm">Explore Collection</a>
        </div>
      `;
      return;
    }

    listEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <a href="/product?sku=${item.sku}" style="font-family:var(--font-serif);font-size:17px;line-height:1.25;display:block;margin-bottom:4px;">${item.name}</a>
            <div style="font-size:12px;color:var(--muted);">Size: ${item.size} &middot; ${item.color}</div>
            <div style="font-size:13px;font-weight:500;margin-top:4px;">${formatUSD(item.price)}</div>
            <div class="qty-control">
              <button data-sku="${item.sku}" data-size="${item.size}" data-delta="-1">&minus;</button>
              <span>${item.qty}</span>
              <button data-sku="${item.sku}" data-size="${item.size}" data-delta="1">+</button>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    listEl.querySelectorAll('.qty-control button').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateQty(btn.dataset.sku, btn.dataset.size, Number(btn.dataset.delta));
      });
    });
  }

  function renderProductCard(product) {
    return `
      <article class="product-card">
        <div class="product-media">
          <a href="/product?sku=${product.sku}">
            <img src="${product.image}" alt="${product.name}" loading="lazy" />
          </a>
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
          <button class="product-quick-add" data-quick-add="${product.sku}">Quick Add &middot; UK 8</button>
        </div>
        <div class="product-category">${product.category}</div>
        <a href="/product?sku=${product.sku}" class="product-name">${product.name}</a>
        <div class="product-price">${formatUSD(product.price)} USD</div>
      </article>
    `;
  }

  function bindQuickAdd(container = document) {
    container.querySelectorAll('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        addToCart(btn.dataset.quickAdd, 'UK 8', 1);
      });
    });
  }

  window.MSHC = {
    getCart,
    addToCart,
    updateQty,
    clearCart,
    formatUSD,
    showToast,
    openSizeGuide,
    openCartDrawer,
    renderProductCard,
    bindQuickAdd
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    renderOverlays();
    updateCartUI();
  });
})();
