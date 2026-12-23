(() => {
  'use strict';
  const {
    BUSINESS,
    CATEGORIES,
    FULFILLMENT_OPTIONS,
    KITCHEN_ESTIMATOR,
    MATERIAL_FILTERS,
    PRODUCTS
  } = window.SKYWOOD_DATA;

const STORAGE_CART = 'skywood_cart_v1';
const STORAGE_ORDERS = 'skywood_orders_v1';

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

const fmtINR = (value) => inr.format(Math.round(value));

const state = {
  category: 'all',
  material: null,
  search: '',
  sort: 'featured',
  cart: loadCart(),
  fulfillment: 'pickup',
  includeGst: false,
  qv: { productId: null, variantIdx: 0, finishIdx: 0, qty: 1 },
  est: {
    layout: 'l-shape',
    sqft: 95,
    finish: 'laminate',
    pack: 'softclose'
  }
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_CART);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_CART, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota errors
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* -------------------------------------------------------------------------- */
/* Category Strip & Filters                                                    */
/* -------------------------------------------------------------------------- */

function renderCategories() {
  const grid = document.getElementById('categoryGrid');
  const displayCats = CATEGORIES.filter((c) => c.id !== 'all');
  grid.innerHTML = displayCats
    .map((cat) => {
      const count = PRODUCTS.filter((p) => p.category === cat.id).length;
      return `
        <button class="cat-card" type="button" data-cat-pick="${cat.id}">
          <div class="cat-thumb">
            <img src="${cat.image}" alt="${escapeHtml(cat.name)}" loading="lazy" />
          </div>
          <div class="cat-body">
            <div class="cat-title">${escapeHtml(cat.name)}</div>
            <div class="cat-count">${count} ${count === 1 ? 'item' : 'items'}</div>
          </div>
        </button>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-cat-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.catPick;
      renderTabs();
      renderProducts();
      document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderTabs() {
  const tabs = document.getElementById('categoryTabs');
  tabs.innerHTML = CATEGORIES.map((c) => {
    const active = state.category === c.id;
    return `<button type="button" role="tab" aria-selected="${active}" class="filter-tab${active ? ' active' : ''}" data-tab="${c.id}">${escapeHtml(c.name)}</button>`;
  }).join('');

  tabs.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.tab;
      renderTabs();
      renderProducts();
    });
  });
}

function renderMaterialChips() {
  const row = document.getElementById('materialChips');
  row.innerHTML = `<span class="material-label">Filter:</span>` +
    MATERIAL_FILTERS.map((m) => {
      const active = state.material === m;
      return `<button type="button" class="chip${active ? ' active' : ''}" data-mat="${escapeHtml(m)}">${escapeHtml(m)}</button>`;
    }).join('') +
    (state.material || state.category !== 'all' || state.search
      ? `<button type="button" class="btn-ghost btn-sm" id="clearFiltersBtn">Reset</button>`
      : '');

  row.querySelectorAll('[data-mat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mat = btn.dataset.mat;
      state.material = state.material === mat ? null : mat;
      renderMaterialChips();
      renderProducts();
    });
  });

  const clearBtn = document.getElementById('clearFiltersBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      state.category = 'all';
      state.material = null;
      state.search = '';
      document.getElementById('searchInput').value = '';
      renderTabs();
      renderMaterialChips();
      renderProducts();
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Product Catalog Grid                                                        */
/* -------------------------------------------------------------------------- */

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  let list = PRODUCTS.filter((p) => {
    if (state.category !== 'all' && p.category !== state.category) return false;
    if (state.material && !p.materials.includes(state.material)) return false;
    if (q) {
      const hay = `${p.name} ${p.brand || ''} ${p.sku} ${p.categoryLabel} ${p.summary} ${p.materials.join(' ')} ${p.variants.map((v) => v.label).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  switch (state.sort) {
    case 'price-asc':
      list = [...list].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list = [...list].sort((a, b) => b.price - a.price);
      break;
    case 'name-asc':
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      break;
  }
  return list;
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  const meta = document.getElementById('resultMeta');
  const items = getFilteredProducts();

  meta.textContent = `Showing ${items.length} of ${PRODUCTS.length} products`;
  renderMaterialChips();

  if (!items.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching hardware found</h3>
        <p>Try clearing a filter or searching by cabinet width (e.g. 450, 600) or material (SS 304, Wooden).</p>
        <button type="button" class="btn btn-outline" id="emptyResetBtn">Show All Products</button>
      </div>
    `;
    document.getElementById('emptyResetBtn').addEventListener('click', () => {
      state.category = 'all';
      state.material = null;
      state.search = '';
      document.getElementById('searchInput').value = '';
      renderTabs();
      renderProducts();
    });
    return;
  }

  grid.innerHTML = items
    .map((p) => {
      const badgeClass =
        p.badgeTone === 'sage'
          ? 'badge-sage'
          : p.badgeTone === 'accent'
            ? 'badge-accent'
            : 'badge-dark';
      const priceNote = p.priceSource === 'directory' ? 'Indicative · dir. rate' : 'Est. starting price';
      return `
        <article class="product-card">
          <div class="product-media" data-qv="${p.id}">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" />
            <div class="product-badges">
              <span class="badge ${badgeClass}">${escapeHtml(p.badge)}</span>
            </div>
          </div>
          <div class="product-body">
            <div class="product-cat">
              <span>${escapeHtml(p.categoryLabel)}</span>
              <span class="mono">${escapeHtml(p.sku)}</span>
            </div>
            <h3 class="product-title" data-qv="${p.id}">${escapeHtml(p.name)}</h3>
            <p class="product-desc">${escapeHtml(p.summary)}</p>
            <div class="product-specs-mini">
              ${p.materials.map((m) => `<span class="spec-pill">${escapeHtml(m)}</span>`).join('')}
              <span class="spec-pill">${p.variants.length} size${p.variants.length > 1 ? 's' : ''}</span>
            </div>
            <div class="product-footer">
              <div class="price-wrap">
                <span class="price-val">${fmtINR(p.price)}</span>
                <span class="price-note">${priceNote}</span>
              </div>
              <div class="card-actions">
                <button type="button" class="btn btn-outline btn-sm" data-qv="${p.id}">Details</button>
                <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">Add</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-qv]').forEach((el) => {
    el.addEventListener('click', () => openQuickView(el.dataset.qv));
  });
  grid.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = PRODUCTS.find((p) => p.id === btn.dataset.add);
      if (!product) return;
      addToCart(product, product.variants[0], product.finishes[0], 1);
      showToast(`Added ${product.name} to cart`);
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Overlay / Drawer / Modal helpers                                            */
/* -------------------------------------------------------------------------- */

function updateOverlayLock() {
  const anyOpen =
    document.getElementById('cartDrawer').classList.contains('open') ||
    document.getElementById('quickViewModal').classList.contains('open') ||
    document.getElementById('checkoutModal').classList.contains('open');
  document.getElementById('overlay').classList.toggle('open', anyOpen);
  document.getElementById('overlay').setAttribute('aria-hidden', String(!anyOpen));
  document.body.classList.toggle('no-scroll', anyOpen);
}

function closeAllPanels() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartDrawer').setAttribute('aria-hidden', 'true');
  ['quickViewModal', 'checkoutModal'].forEach((id) => {
    const el = document.getElementById(id);
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  });
  updateOverlayLock();
}

function openCart() {
  closeAllPanels();
  const drawer = document.getElementById('cartDrawer');
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  renderCart();
  updateOverlayLock();
}

/* -------------------------------------------------------------------------- */
/* Quick-View Modal                                                            */
/* -------------------------------------------------------------------------- */

function openQuickView(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  state.qv = { productId, variantIdx: 0, finishIdx: 0, qty: 1 };
  renderQuickView();
  closeAllPanels();
  const modal = document.getElementById('quickViewModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  updateOverlayLock();
}

function renderQuickView() {
  const product = PRODUCTS.find((p) => p.id === state.qv.productId);
  if (!product) return;
  const variant = product.variants[state.qv.variantIdx];
  const finish = product.finishes[state.qv.finishIdx];
  const unitPrice = product.price + variant.delta;
  const waMsg = encodeURIComponent(
    `Hello Skywood Interior Solutions, I am interested in:\n• ${product.name} (${product.sku})\n• Variant: ${variant.label}\n• Finish: ${finish}\n• Qty: ${state.qv.qty}\nPlease confirm live price & availability.`
  );

  document.getElementById('qvCategory').textContent = `${product.brand ? `${product.brand} · ` : ''}${product.categoryLabel} · ${product.sku}`;
  document.getElementById('qvContent').innerHTML = `
    <div class="qv-media">
      <img src="${product.image}" alt="${escapeHtml(product.name)}" />
    </div>
    <div class="qv-body">
      <div>
        <h2 id="qvTitle" style="font-size:28px; margin-bottom:6px;">${escapeHtml(product.name)}</h2>
        <div class="qv-price">${fmtINR(unitPrice)}</div>
        <div style="font-size:12px; color:var(--ink-muted); margin-top:2px;">
          ${product.priceSource === 'directory' ? 'Anchored to published trade-directory rate — confirm before dispatch' : 'Indicative retail estimate — confirm live showroom quote'}
        </div>
      </div>

      <p style="font-size:14px; color:var(--ink-soft); margin:0;">${escapeHtml(product.summary)}</p>

      <div class="variant-group">
        <label>Size / Configuration</label>
        <div class="variant-row">
          ${product.variants
            .map((v, i) => `
              <button type="button" class="var-btn${i === state.qv.variantIdx ? ' active' : ''}" data-var="${i}">
                ${escapeHtml(v.label)}${v.delta ? ` (+${fmtINR(v.delta)})` : ''}
              </button>
            `)
            .join('')}
        </div>
      </div>

      <div class="variant-group">
        <label>Finish</label>
        <div class="variant-row">
          ${product.finishes
            .map((f, i) => `
              <button type="button" class="var-btn${i === state.qv.finishIdx ? ' active' : ''}" data-fin="${i}">${escapeHtml(f)}</button>
            `)
            .join('')}
        </div>
      </div>

      <table class="specs-table">
        ${Object.entries(product.specs)
          .map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${escapeHtml(v)}</td></tr>`)
          .join('')}
      </table>

      <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; margin-top:4px;">
        <div class="qty-control" aria-label="Quantity">
          <button type="button" id="qvMinus" aria-label="Decrease quantity">−</button>
          <span>${state.qv.qty}</span>
          <button type="button" id="qvPlus" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="btn btn-primary" style="flex:1" id="qvAddBtn">
          Add to Cart · ${fmtINR(unitPrice * state.qv.qty)}
        </button>
      </div>

      <a class="btn btn-outline btn-block btn-sm" href="https://wa.me/${BUSINESS.whatsappNumber}?text=${waMsg}" target="_blank" rel="noopener noreferrer">
        Ask Live Price on WhatsApp
      </a>
    </div>
  `;

  document.querySelectorAll('[data-var]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.qv.variantIdx = Number(btn.dataset.var);
      renderQuickView();
    });
  });
  document.querySelectorAll('[data-fin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.qv.finishIdx = Number(btn.dataset.fin);
      renderQuickView();
    });
  });
  document.getElementById('qvMinus').addEventListener('click', () => {
    state.qv.qty = Math.max(1, state.qv.qty - 1);
    renderQuickView();
  });
  document.getElementById('qvPlus').addEventListener('click', () => {
    state.qv.qty = Math.min(50, state.qv.qty + 1);
    renderQuickView();
  });
  document.getElementById('qvAddBtn').addEventListener('click', () => {
    addToCart(product, variant, finish, state.qv.qty);
    showToast(`Added ${state.qv.qty}× ${product.name}`);
    openCart();
  });
}

/* -------------------------------------------------------------------------- */
/* Cart & Checkout                                                             */
/* -------------------------------------------------------------------------- */

function addToCart(product, variant, finish, qty) {
  const key = `${product.id}__${variant.label}__${finish}`;
  const unitPrice = product.price + variant.delta;
  const existing = state.cart.find((item) => item.key === key);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + qty);
  } else {
    state.cart.push({
      key,
      productId: product.id,
      sku: product.sku,
      name: product.name,
      image: product.image,
      variant: variant.label,
      finish,
      unitPrice,
      qty
    });
  }
  saveCart();
  updateCartBadge();
}

function getCartTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const fulfillObj = FULFILLMENT_OPTIONS.find((f) => f.id === state.fulfillment) || FULFILLMENT_OPTIONS[0];
  const gst = state.includeGst ? Math.round(subtotal * 0.18) : 0;
  const shipping = state.cart.length ? fulfillObj.fee : 0;
  const total = subtotal + gst + shipping;
  return { subtotal, gst, shipping, total, fulfillObj };
}

function updateCartBadge() {
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById('cartBadge');
  badge.textContent = String(count);
  badge.classList.toggle('empty', count === 0);
  const mobileBadge = document.getElementById('mobileCartBadge');
  if (mobileBadge) {
    mobileBadge.textContent = String(count);
    mobileBadge.classList.toggle('empty', count === 0);
  }
}

function renderFulfillmentOptions() {
  const sel = document.getElementById('fulfillmentSelect');
  sel.innerHTML = FULFILLMENT_OPTIONS.map(
    (opt) => `<option value="${opt.id}"${opt.id === state.fulfillment ? ' selected' : ''}>${escapeHtml(opt.label)}${opt.fee ? ` (${fmtINR(opt.fee)})` : ''}</option>`
  ).join('');
}

function renderCart() {
  const body = document.getElementById('cartItems');
  const foot = document.getElementById('cartFooter');
  updateCartBadge();

  if (!state.cart.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <p style="font-family:var(--font-display); font-size:21px; color:var(--ink); margin-bottom:6px;">Your cart is empty</p>
        <p style="font-size:13.5px;">Add corner units, pantry pull-outs, cutlery baskets, or locks to request an order quote.</p>
        <button type="button" class="btn btn-outline btn-sm" id="cartBrowseBtn">Browse Hardware</button>
      </div>
    `;
    foot.style.display = 'none';
    document.getElementById('cartBrowseBtn').addEventListener('click', () => {
      closeAllPanels();
      document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  foot.style.display = 'block';
  body.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" />
          <div>
            <div class="cart-item-title">${escapeHtml(item.name)}</div>
            <div class="cart-item-meta">${escapeHtml(item.variant)} · ${escapeHtml(item.finish)}</div>
            <div class="cart-item-row">
              <div class="qty-control">
                <button type="button" data-qty-dec="${escapeHtml(item.key)}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-inc="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button>
              </div>
              <span class="tabular" style="font-weight:600; font-size:14px;">${fmtINR(item.unitPrice * item.qty)}</span>
            </div>
            <div style="margin-top:6px;">
              <button type="button" class="remove-link" data-remove="${escapeHtml(item.key)}">Remove</button>
            </div>
          </div>
        </div>
      `
    )
    .join('');

  body.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = state.cart.find((i) => i.key === btn.dataset.qtyDec);
      if (!target) return;
      target.qty -= 1;
      if (target.qty <= 0) state.cart = state.cart.filter((i) => i.key !== target.key);
      saveCart();
      renderCart();
    });
  });

  body.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = state.cart.find((i) => i.key === btn.dataset.qtyInc);
      if (!target) return;
      target.qty = Math.min(99, target.qty + 1);
      saveCart();
      renderCart();
    });
  });

  body.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cart = state.cart.filter((i) => i.key !== btn.dataset.remove);
      saveCart();
      renderCart();
    });
  });

  const { subtotal, gst, shipping, total } = getCartTotals();
  document.getElementById('cartSubtotal').textContent = fmtINR(subtotal);
  document.getElementById('gstRow').hidden = !state.includeGst;
  document.getElementById('cartGst').textContent = fmtINR(gst);
  document.getElementById('cartShipping').textContent = shipping ? fmtINR(shipping) : 'Free';
  document.getElementById('cartTotal').textContent = fmtINR(total);
}

function openCheckout() {
  if (!state.cart.length) return;
  closeAllPanels();
  const { subtotal, gst, shipping, total, fulfillObj } = getCartTotals();
  const content = document.getElementById('checkoutContent');
  content.innerHTML = `
    <div style="background:var(--surface-warm); border:1px solid var(--border); border-radius:var(--radius-sm); padding:13px 15px; margin-bottom:18px; font-size:13px;">
      <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
        <span><strong>${state.cart.reduce((s, i) => s + i.qty, 0)} item(s)</strong> · ${escapeHtml(fulfillObj.label)}</span>
        <strong class="tabular">${fmtINR(total)}</strong>
      </div>
      <div style="font-size:11.5px; color:var(--ink-muted);">
        Subtotal ${fmtINR(subtotal)}${state.includeGst ? ` + GST ${fmtINR(gst)}` : ''} + Delivery ${shipping ? fmtINR(shipping) : 'Free'}
      </div>
    </div>

    <form id="checkoutForm" class="form-grid" style="margin-top:0">
      <div class="field">
        <label for="coName">Customer / Firm Name *</label>
        <input id="coName" class="field-input" required placeholder="Your name or studio" />
      </div>
      <div class="field">
        <label for="coPhone">Mobile / WhatsApp *</label>
        <input id="coPhone" type="tel" class="field-input" required placeholder="+91 98XXX XXXXX" />
      </div>
      <div class="field">
        <label for="coEmail">Email (Optional)</label>
        <input id="coEmail" type="email" class="field-input" placeholder="you@example.com" />
      </div>
      <div class="field">
        <label for="coGstin">GSTIN (Optional for B2B Invoice)</label>
        <input id="coGstin" class="field-input" placeholder="09XXXXXXXXXXX1Z" />
      </div>
      <div class="field full">
        <label for="coAddress">Delivery Address / Pickup Note *</label>
        <textarea id="coAddress" class="field-input" required style="min-height:70px" placeholder="Full delivery address in Noida/NCR, or preferred Sector 9 showroom pickup date..."></textarea>
      </div>
      <div class="field full">
        <label>Preferred Payment Mode (Demo — No Real Charge)</label>
        <label class="pay-option">
          <input type="radio" name="payMode" value="WhatsApp Proforma Invoice" checked />
          <div><strong>Confirm &amp; Pay via Showroom Proforma</strong><span>Send order list on WhatsApp to confirm live stock &amp; UPI/bank invoice.</span></div>
        </label>
        <label class="pay-option">
          <input type="radio" name="payMode" value="UPI / Razorpay (Connect Gateway)" />
          <div><strong>UPI / Cards / NetBanking (Razorpay Ready)</strong><span>Demo placeholder — connect your live Razorpay merchant keys before launch.</span></div>
        </label>
        <label class="pay-option">
          <input type="radio" name="payMode" value="Pay at Sector 9 Showroom" />
          <div><strong>Reserve for Showroom Pickup</strong><span>Inspect finishes at I-22, Sector 9, Noida and pay in-store.</span></div>
        </label>
      </div>
      <div class="field full">
        <button type="submit" class="btn btn-primary btn-block">Generate Order Request</button>
      </div>
    </form>
  `;

  document.getElementById('checkoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('coName').value.trim();
    const phone = document.getElementById('coPhone').value.trim();
    const address = document.getElementById('coAddress').value.trim();
    if (!name || !phone || !address) {
      showToast('Please fill name, phone, and address');
      return;
    }
    const email = document.getElementById('coEmail').value.trim();
    const gstin = document.getElementById('coGstin').value.trim();
    const payMode = document.querySelector('input[name="payMode"]:checked').value;
    const orderId = `SKY-${Date.now().toString().slice(-6)}`;

    const lines = [
      `Order Request: ${orderId}`,
      `Store: ${BUSINESS.name}`,
      `Customer: ${name} (${phone})${email ? ` · ${email}` : ''}`,
      gstin ? `GSTIN: ${gstin}` : null,
      `Fulfillment: ${fulfillObj.label}`,
      `Address/Note: ${address}`,
      `Payment Preference: ${payMode}`,
      '',
      'Items:',
      ...state.cart.map(
        (item) => `- ${item.qty}× ${item.name} [${item.sku}] | ${item.variant} | ${item.finish} — ${fmtINR(item.unitPrice * item.qty)}`
      ),
      '',
      `Subtotal: ${fmtINR(subtotal)}`,
      state.includeGst ? `Est. GST (18%): ${fmtINR(gst)}` : null,
      `Delivery/Pickup: ${shipping ? fmtINR(shipping) : 'Free'}`,
      `Indicative Total: ${fmtINR(total)}`,
      '(Please confirm live showroom pricing & stock availability.)'
    ].filter(Boolean);

    const summaryText = lines.join('\n');

    try {
      const prev = JSON.parse(localStorage.getItem(STORAGE_ORDERS) || '[]');
      prev.unshift({ orderId, createdAt: new Date().toISOString(), total, summaryText });
      localStorage.setItem(STORAGE_ORDERS, JSON.stringify(prev.slice(0, 15)));
    } catch {
      // Ignore storage error
    }

    state.cart = [];
    saveCart();
    updateCartBadge();

    const waUrl = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(summaryText)}`;
    content.innerHTML = `
      <div class="order-confirm">
        <h4>Order Request ${orderId} Ready</h4>
        <p style="font-size:13.5px; margin:0; color:var(--ink);">No payment has been charged in this demo storefront. Send your summary directly to Skywood on WhatsApp to confirm live rates and dispatch timing.</p>
      </div>
      <div class="order-pre" id="orderSummaryText">${escapeHtml(summaryText)}</div>
      <div style="display:flex; flex-wrap:wrap; gap:10px;">
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sage" style="flex:1">Send Order on WhatsApp</a>
        <button type="button" class="btn btn-outline" id="copyOrderBtn">Copy Summary</button>
      </div>
      <button type="button" class="btn btn-ghost btn-block" style="margin-top:10px;" data-close-modal="checkoutModal">Continue Browsing</button>
    `;

    document.getElementById('copyOrderBtn').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(summaryText);
        showToast('Order summary copied');
      } catch {
        showToast('Select and copy the summary above');
      }
    });
    content.querySelector('[data-close-modal="checkoutModal"]').addEventListener('click', closeAllPanels);
  });

  const modal = document.getElementById('checkoutModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  updateOverlayLock();
}

/* -------------------------------------------------------------------------- */
/* Modular Kitchen Quote Estimator                                             */
/* -------------------------------------------------------------------------- */

  let kitchen3d = null;

  function render3DSpecs(data) {
    const specsEl = document.getElementById('k3dSpecs');
    if (!specsEl || !data) return;
    const layoutObj = KITCHEN_ESTIMATOR.layouts.find((l) => l.id === data.layout);
    const titleEl = document.getElementById('k3dTitle');
    if (titleEl && layoutObj) {
      titleEl.textContent = `${layoutObj.name} Kitchen · 3D Model`;
    }
    specsEl.innerHTML = `
      <div class="k3d-spec">
        <div class="k3d-spec-label">Footprint (W × D)</div>
        <div class="k3d-spec-val">${data.footprintW.toFixed(1)} × ${data.footprintD.toFixed(1)} ft</div>
      </div>
      <div class="k3d-spec">
        <div class="k3d-spec-label">Cabinet Run</div>
        <div class="k3d-spec-val">${data.totalRunningFt} rft</div>
      </div>
      <div class="k3d-spec">
        <div class="k3d-spec-label">Base / Drawers</div>
        <div class="k3d-spec-val">${data.baseModules} / ${data.drawerModules}</div>
      </div>
      <div class="k3d-spec">
        <div class="k3d-spec-label">Wall Units</div>
        <div class="k3d-spec-val">${data.wallModules} units</div>
      </div>
      <div class="k3d-spec">
        <div class="k3d-spec-label">Corner Mechanisms</div>
        <div class="k3d-spec-val">${data.cornerUnits ? `${data.cornerUnits}× ${data.hasCornerHw ? 'Magic' : 'Carousel'}` : 'None'}</div>
      </div>
      <div class="k3d-spec">
        <div class="k3d-spec-label">Welkin Tall Unit</div>
        <div class="k3d-spec-val">${data.tallUnits ? `${data.tallUnits}× 7.3 ft` : 'Optional'}</div>
      </div>
    `;
  }

  function renderAllPlansGallery() {
    const grid = document.getElementById('plans3dGrid');
    if (!grid || !window.SKYWOOD_3D) return;
    grid.innerHTML = KITCHEN_ESTIMATOR.layouts
      .map((l) => {
        const cfg = { layout: l.id, sqft: l.defaultSqft, finish: state.est.finish, pack: state.est.pack };
        const d = window.SKYWOOD_3D.computeLayoutData(cfg);
        const active = state.est.layout === l.id;
        return `
          <button type="button" class="plan-3d-card${active ? ' active' : ''}" data-plan-pick="${l.id}">
            <canvas data-plan-canvas="${l.id}" aria-label="${escapeHtml(l.name)} 3D preview"></canvas>
            <div class="plan-3d-info">
              <div class="plan-3d-name">
                <span>${escapeHtml(l.name)}</span>
                <span style="font-family:var(--font-body); font-size:10.5px; color:var(--accent);">${l.defaultSqft} ft²</span>
              </div>
              <div class="plan-3d-meta">${d.footprintW.toFixed(1)} × ${d.footprintD.toFixed(1)} ft · ${d.totalRunningFt} rft</div>
            </div>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-plan-canvas]').forEach((cvs) => {
      const l = KITCHEN_ESTIMATOR.layouts.find((item) => item.id === cvs.dataset.planCanvas);
      window.SKYWOOD_3D.renderLayoutThumbnail(cvs, {
        layout: l.id,
        sqft: l.defaultSqft,
        finish: state.est.finish,
        pack: state.est.pack
      });
    });

    grid.querySelectorAll('[data-plan-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = KITCHEN_ESTIMATOR.layouts.find((l) => l.id === btn.dataset.planPick);
        if (!picked) return;
        state.est.layout = picked.id;
        state.est.sqft = picked.defaultSqft;
        document.getElementById('estSqftRange').value = String(picked.defaultSqft);
        renderEstimator();
        document.querySelector('.viewer-3d-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function renderEstimator() {
  const layoutEl = document.getElementById('estLayouts');
  const finishEl = document.getElementById('estFinishes');
  const packEl = document.getElementById('estPacks');

  layoutEl.innerHTML = KITCHEN_ESTIMATOR.layouts
    .map((l) => `
      <button type="button" class="opt-btn${state.est.layout === l.id ? ' active' : ''}" data-layout="${l.id}">
        <span class="opt-btn-title">${escapeHtml(l.name)}</span>
        <span class="opt-btn-sub">${escapeHtml(l.sub)}</span>
      </button>
    `)
    .join('');

  finishEl.innerHTML = KITCHEN_ESTIMATOR.finishes
    .map((f) => `
      <button type="button" class="opt-btn${state.est.finish === f.id ? ' active' : ''}" data-finish="${f.id}">
        <span class="opt-btn-title">${escapeHtml(f.name)}</span>
        <span class="opt-btn-sub">${escapeHtml(f.sub)}</span>
      </button>
    `)
    .join('');

  packEl.innerHTML = KITCHEN_ESTIMATOR.hardwarePacks
    .map((p) => `
      <button type="button" class="opt-btn${state.est.pack === p.id ? ' active' : ''}" data-pack="${p.id}">
        <span class="opt-btn-title">${escapeHtml(p.name)}</span>
        <span class="opt-btn-sub">${escapeHtml(p.sub)}</span>
      </button>
    `)
    .join('');

  layoutEl.querySelectorAll('[data-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const picked = KITCHEN_ESTIMATOR.layouts.find((l) => l.id === btn.dataset.layout);
      state.est.layout = picked.id;
      state.est.sqft = picked.defaultSqft;
      document.getElementById('estSqftRange').value = String(picked.defaultSqft);
      renderEstimator();
    });
  });

  finishEl.querySelectorAll('[data-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.est.finish = btn.dataset.finish;
      renderEstimator();
    });
  });

  packEl.querySelectorAll('[data-pack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.est.pack = btn.dataset.pack;
      renderEstimator();
    });
  });

  const layout = KITCHEN_ESTIMATOR.layouts.find((l) => l.id === state.est.layout);
  const finish = KITCHEN_ESTIMATOR.finishes.find((f) => f.id === state.est.finish);
  const pack = KITCHEN_ESTIMATOR.hardwarePacks.find((p) => p.id === state.est.pack);

  const woodworkBase = state.est.sqft * finish.rate * layout.factor;
  const low = Math.round((woodworkBase + pack.addOn) / 1000) * 1000;
  const high = Math.round((low * 1.18) / 1000) * 1000;

  document.getElementById('estSqftLabel').textContent = `${state.est.sqft} sq ft`;
  document.getElementById('estRange').textContent = `${fmtINR(low)} – ${fmtINR(high)}`;
  document.getElementById('estRateNote').textContent = `${finish.name} (${fmtINR(finish.rate)}/sq ft base) + ${pack.name} hardware`;

  document.getElementById('estBreakdown').innerHTML = `
    <div class="est-row"><span>Layout</span><span>${escapeHtml(layout.name)} (${state.est.sqft} sq ft)</span></div>
    <div class="est-row"><span>Woodwork &amp; Finish</span><span>${fmtINR(woodworkBase)}</span></div>
    <div class="est-row"><span>Hardware Bundle</span><span>${fmtINR(pack.addOn)}</span></div>
    <div class="est-row"><span>Showroom Visit</span><span>Free Consultation</span></div>
  `;

  const estSummary = `Hello Skywood Interior Solutions, I used your Modular Kitchen 3D Planner:\n• Layout: ${layout.name} (${state.est.sqft} sq ft)\n• Finish: ${finish.name}\n• Hardware Pack: ${pack.name}\n• Indicative Budget: ${fmtINR(low)} – ${fmtINR(high)}${kitchen3d ? `\n• 3D Model Footprint: ${kitchen3d.getData().footprintW.toFixed(1)} × ${kitchen3d.getData().footprintD.toFixed(1)} ft (${kitchen3d.getData().totalRunningFt} rft)` : ''}\nPlease arrange a free showroom consultation or site measurement.`;
  document.getElementById('estWhatsappBtn').href = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(estSummary)}`;

  if (kitchen3d) {
    kitchen3d.update({ ...state.est });
  }
  document.querySelectorAll('[data-3d-finish]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset['3dFinish'] === state.est.finish);
  });
  renderAllPlansGallery();

  document.getElementById('estSendToContact').onclick = () => {
    document.getElementById('inqType').value = 'Modular Kitchen Consultation';
    document.getElementById('inqMessage').value = estSummary.replace('Hello Skywood Interior Solutions, ', '');
  };
}

/* -------------------------------------------------------------------------- */
/* Event Wiring & Init                                                         */
/* -------------------------------------------------------------------------- */

function init() {
  document.getElementById('footerYear').textContent = String(new Date().getFullYear());

  renderCategories();
  renderTabs();
  renderProducts();
  renderFulfillmentOptions();
  updateCartBadge();
  const canvas3d = document.getElementById('kitchen3dCanvas');
  if (canvas3d && window.SKYWOOD_3D) {
    kitchen3d = window.SKYWOOD_3D.createKitchen3DViewer(canvas3d, render3DSpecs);
    if (kitchen3d) {
      kitchen3d.update({ ...state.est });
      document.querySelectorAll('[data-3d-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-3d-view]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          kitchen3d.setView(btn.dataset['3dView']);
          const spinBtn = document.getElementById('k3dSpinBtn');
          if (spinBtn) spinBtn.classList.remove('active');
        });
      });
      const xrayBtn = document.getElementById('k3dXrayBtn');
      if (xrayBtn) {
        xrayBtn.addEventListener('click', () => {
          const on = kitchen3d.toggleXray();
          xrayBtn.classList.toggle('active', on);
          showToast(on ? 'Hardware X-Ray on — showing internal units' : 'Solid shutter view restored');
        });
      }
      const lightBtn = document.getElementById('k3dLightBtn');
      if (lightBtn) {
        lightBtn.addEventListener('click', () => {
          const evening = kitchen3d.toggleLighting();
          lightBtn.classList.toggle('active', evening);
          lightBtn.textContent = evening ? 'Daylight' : 'Evening LED';
          showToast(evening ? 'Evening warm LED lighting on' : 'Daylight view restored');
        });
      }
      document.querySelectorAll('[data-3d-finish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.est.finish = btn.dataset['3dFinish'];
          renderEstimator();
          showToast(`Switched finish to ${btn.textContent.trim()}`);
        });
      });
      const spinBtn = document.getElementById('k3dSpinBtn');
      if (spinBtn) {
        spinBtn.addEventListener('click', () => {
          const on = kitchen3d.toggleRotate();
          spinBtn.classList.toggle('active', on);
        });
      }
      const saveBtn = document.getElementById('k3dSaveBtn');
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          const ok = kitchen3d.exportPng();
          showToast(ok ? 'Saved 3D layout snapshot PNG' : 'Could not export image');
        });
      }
      const zoomInBtn = document.getElementById('k3dZoomIn');
      if (zoomInBtn) zoomInBtn.addEventListener('click', () => kitchen3d.zoom(-2.5));
      const zoomOutBtn = document.getElementById('k3dZoomOut');
      if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => kitchen3d.zoom(2.5));
    }
  }
  renderEstimator();

  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  document.getElementById('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  document.getElementById('openCartBtn').addEventListener('click', openCart);
  const mobileCartBtn = document.getElementById('mobileCartBtn');
  if (mobileCartBtn) mobileCartBtn.addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeAllPanels);
  document.getElementById('overlay').addEventListener('click', closeAllPanels);
  document.getElementById('openCheckoutBtn').addEventListener('click', openCheckout);

  document.getElementById('fulfillmentSelect').addEventListener('change', (e) => {
    state.fulfillment = e.target.value;
    renderCart();
  });

  document.getElementById('gstToggle').addEventListener('change', (e) => {
    state.includeGst = e.target.checked;
    renderCart();
  });

  document.getElementById('estSqftRange').addEventListener('input', (e) => {
    state.est.sqft = Number(e.target.value);
    renderEstimator();
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllPanels);
  });

  document.querySelectorAll('[data-cat-jump]').forEach((link) => {
    link.addEventListener('click', () => {
      state.category = link.dataset.catJump;
      renderTabs();
      renderProducts();
    });
  });

  const welkinBtn = document.getElementById('shopWelkinBtn');
  if (welkinBtn) {
    welkinBtn.addEventListener('click', () => {
      state.category = 'all';
      state.material = 'Welkin';
      state.search = '';
      document.getElementById('searchInput').value = '';
      renderTabs();
      renderProducts();
      document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
    });
  }

  const blumBtn = document.getElementById('shopBlumBtn');
  if (blumBtn) {
    blumBtn.addEventListener('click', () => {
      state.category = 'all';
      state.material = 'Blum';
      state.search = '';
      document.getElementById('searchInput').value = '';
      renderTabs();
      renderProducts();
      document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
    });
  }

  const menuToggle = document.getElementById('menuToggleBtn');
  const mobileNav = document.getElementById('mobileNav');
  menuToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  document.getElementById('inquiryForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('inqName').value.trim();
    const phone = document.getElementById('inqPhone').value.trim();
    const type = document.getElementById('inqType').value;
    const city = document.getElementById('inqCity').value.trim();
    const message = document.getElementById('inqMessage').value.trim();

    if (!name || !phone) {
      document.getElementById('inqStatus').style.color = 'var(--danger)';
      document.getElementById('inqStatus').textContent = 'Please enter your name and phone number.';
      return;
    }

    const text = `Hello Skywood Interior Solutions,\nInquiry: ${type}\nName: ${name}\nPhone: ${phone}${city ? `\nLocation: ${city}` : ''}${message ? `\nDetails: ${message}` : ''}`;
    document.getElementById('inqStatus').style.color = 'var(--sage)';
    document.getElementById('inqStatus').textContent = 'Ready to send!';
    const box = document.getElementById('inqWhatsappBox');
    box.hidden = false;
    document.getElementById('inqWhatsappLink').href = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(text)}`;
    showToast('Inquiry prepared — tap WhatsApp to send');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllPanels();
      mobileNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

init();
})();
