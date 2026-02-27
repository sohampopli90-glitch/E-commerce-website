/**
 * NeoCommerce — script.js
 * Modular Vanilla JavaScript
 * Sections: Config → Products → Render → Cart → DarkMode → UI
 */

'use strict';

/* ==================== PRODUCT DATA ==================== */
const PRODUCTS = [
    {
        id: 1,
        name: 'ProAudio X1 Headphones',
        category: 'audio',
        categoryLabel: 'Audio',
        price: 299,
        oldPrice: 399,
        discount: 25,
        rating: 4.9,
        reviews: 1284,
        badge: 'hot',
        badgeLabel: '🔥 Hot',
        emoji: '🎧',
        description: 'Premium noise-cancelling wireless headphones',
    },
    {
        id: 2,
        name: 'NeoWatch Pro S3',
        category: 'wearables',
        categoryLabel: 'Wearables',
        price: 449,
        oldPrice: null,
        discount: null,
        rating: 4.8,
        reviews: 876,
        badge: 'new',
        badgeLabel: '✨ New',
        emoji: '⌚',
        description: 'Smart health & fitness tracking watch',
    },
    {
        id: 3,
        name: 'SlimWallet V2',
        category: 'accessories',
        categoryLabel: 'Accessories',
        price: 79,
        oldPrice: 99,
        discount: 20,
        rating: 4.7,
        reviews: 2103,
        badge: 'sale',
        badgeLabel: '💸 Sale',
        emoji: '👜',
        description: 'Minimalist RFID-blocking leather wallet',
    },
    {
        id: 4,
        name: 'BassBlast Speaker',
        category: 'audio',
        categoryLabel: 'Audio',
        price: 189,
        oldPrice: 229,
        discount: 17,
        rating: 4.6,
        reviews: 654,
        badge: null,
        badgeLabel: null,
        emoji: '🔊',
        description: 'Portable 360° Bluetooth speaker',
    },
    {
        id: 5,
        name: 'AeroFrame Sunglasses',
        category: 'accessories',
        categoryLabel: 'Accessories',
        price: 149,
        oldPrice: null,
        discount: null,
        rating: 4.9,
        reviews: 341,
        badge: 'new',
        badgeLabel: '✨ New',
        emoji: '🕶️',
        description: 'Polarized UV400 titanium-frame sunglasses',
    },
    {
        id: 6,
        name: 'KeyMech 75% Pro',
        category: 'tech',
        categoryLabel: 'Tech',
        price: 219,
        oldPrice: 279,
        discount: 22,
        rating: 4.8,
        reviews: 987,
        badge: 'sale',
        badgeLabel: '💸 Sale',
        emoji: '⌨️',
        description: 'Compact RGB mechanical keyboard',
    },
    {
        id: 7,
        name: 'ZenBuds Pro III',
        category: 'audio',
        categoryLabel: 'Audio',
        price: 169,
        oldPrice: 199,
        discount: 15,
        rating: 4.7,
        reviews: 1567,
        badge: null,
        badgeLabel: null,
        emoji: '🎵',
        description: 'True wireless earbuds with ANC',
    },
    {
        id: 8,
        name: 'FitBand Ultra',
        category: 'wearables',
        categoryLabel: 'Wearables',
        price: 99,
        oldPrice: 129,
        discount: 23,
        rating: 4.5,
        reviews: 2450,
        badge: 'hot',
        badgeLabel: '🔥 Hot',
        emoji: '🏃',
        description: 'Advanced fitness & sleep tracker band',
    },
];

/* ==================== STATE ==================== */
const state = {
    cart: [],
    filter: 'all',
};

/* ==================== HELPERS ==================== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function formatPrice(n) {
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function generateStars(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

/* ==================== DARK MODE ==================== */
const DarkMode = (() => {
    const STORAGE_KEY = 'neocommerce-theme';

    function init() {
        const saved = localStorage.getItem(STORAGE_KEY);
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = saved || (prefersDark ? 'dark' : 'light');
        applyTheme(theme, false);

        $('#themeToggle').addEventListener('click', toggle);
    }

    function toggle() {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark', true);
    }

    function applyTheme(theme, animate) {
        if (animate) {
            document.documentElement.style.transition = 'background 0.4s ease, color 0.4s ease';
            setTimeout(() => { document.documentElement.style.transition = ''; }, 500);
        }
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(STORAGE_KEY, theme);
    }

    return { init };
})();

/* ==================== NAVBAR ==================== */
const Navbar = (() => {
    function init() {
        const navbar = $('#navbar');
        const menuBtn = $('#mobileMenuBtn');
        const mobileMenu = $('#mobileMenu');

        // Scroll → shadow
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 20);
        }, { passive: true });

        // Mobile menu toggle
        menuBtn.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.toggle('open');
            menuBtn.classList.toggle('open', isOpen);
            menuBtn.setAttribute('aria-expanded', isOpen);
        });

        // Close mobile menu on link click
        $$('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                menuBtn.classList.remove('open');
                menuBtn.setAttribute('aria-expanded', false);
            });
        });

        // Smooth scroll for all nav links
        $$('[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', e => {
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    const offset = 80;
                    const top = target.getBoundingClientRect().top + window.scrollY - offset;
                    window.scrollTo({ top, behavior: 'smooth' });
                }
            });
        });
    }

    return { init };
})();

/* ==================== PRODUCT RENDER ==================== */
const Products = (() => {
    function createCard(product) {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.setAttribute('role', 'listitem');
        card.dataset.category = product.category;

        const oldPriceHTML = product.oldPrice
            ? `<span class="product-price-old">${formatPrice(product.oldPrice)}</span>`
            : '';
        const discountHTML = product.discount
            ? `<span class="product-price-discount">-${product.discount}%</span>`
            : '';
        const badgeHTML = product.badge
            ? `<span class="product-badge badge-${product.badge}">${product.badgeLabel}</span>`
            : '';

        card.innerHTML = `
      <div class="product-card-img">
        ${badgeHTML}
        <button class="product-wishlist" aria-label="Add ${product.name} to wishlist" data-id="${product.id}">♡</button>
        <span aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-card-body">
        <span class="product-category">${product.categoryLabel}</span>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-rating" aria-label="${product.rating} out of 5 stars, ${product.reviews} reviews">
          <span class="stars" aria-hidden="true">${generateStars(product.rating)}</span>
          <span class="rating-count">${product.rating} (${product.reviews.toLocaleString()})</span>
        </div>
        <div class="product-price-row">
          <span class="product-price">${formatPrice(product.price)}</span>
          ${oldPriceHTML}
          ${discountHTML}
        </div>
        <button class="product-add-btn" data-id="${product.id}" aria-label="Add ${product.name} to cart">
          <span>Add to Cart</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
        </button>
      </div>
    `;

        // Add to cart
        card.querySelector('.product-add-btn').addEventListener('click', function () {
            Cart.add(product.id);
            animateButton(this);
        });

        // Wishlist toggle
        card.querySelector('.product-wishlist').addEventListener('click', function () {
            this.textContent = this.textContent === '♡' ? '♥' : '♡';
            this.style.color = this.textContent === '♥' ? 'var(--clr-accent)' : '';
            Toast.show(this.textContent === '♥' ? `❤️ Added to wishlist` : `🤍 Removed from wishlist`);
        });

        return card;
    }

    function animateButton(btn) {
        btn.classList.add('added');
        const originalHTML = btn.innerHTML;
        btn.innerHTML = `<span>Added! ✓</span>`;
        btn.disabled = true;
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.classList.remove('added');
            btn.disabled = false;
        }, 1500);
    }

    function render(filter = 'all') {
        const grid = $('#productsGrid');
        const filtered = filter === 'all'
            ? PRODUCTS
            : PRODUCTS.filter(p => p.category === filter);

        grid.innerHTML = '';

        filtered.forEach((product, i) => {
            const card = createCard(product);
            card.style.animationDelay = `${i * 0.07}s`;
            grid.appendChild(card);
        });
    }

    function initFilters() {
        $$('.filter-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                $$('.filter-btn').forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                this.classList.add('active');
                this.setAttribute('aria-selected', 'true');
                state.filter = this.dataset.filter;
                render(state.filter);
            });
        });
    }

    function init() {
        render();
        initFilters();
    }

    return { init, render };
})();

/* ==================== CART ==================== */
const Cart = (() => {
    const STORAGE_KEY = 'neocommerce-cart';

    function load() {
        try {
            state.cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            state.cart = [];
        }
    }

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    }

    function getItem(productId) {
        return state.cart.find(i => i.id === productId);
    }

    function getTotalCount() {
        return state.cart.reduce((sum, i) => sum + i.qty, 0);
    }

    function getTotalPrice() {
        return state.cart.reduce((sum, i) => {
            const product = PRODUCTS.find(p => p.id === i.id);
            return sum + (product ? product.price * i.qty : 0);
        }, 0);
    }

    function add(productId) {
        const existing = getItem(productId);
        const product = PRODUCTS.find(p => p.id === productId);

        if (existing) {
            existing.qty += 1;
        } else {
            state.cart.push({ id: productId, qty: 1 });
        }

        save();
        updateBadge();
        Toast.show(`🛒 ${product.name} added to cart`);
    }

    function remove(productId) {
        const idx = state.cart.findIndex(i => i.id === productId);
        if (idx !== -1) state.cart.splice(idx, 1);
        save();
        updateBadge();
        renderPanel();
    }

    function updateQty(productId, delta) {
        const item = getItem(productId);
        if (!item) return;
        item.qty = Math.max(1, item.qty + delta);
        save();
        updateBadge();
        renderPanel();
    }

    function clear() {
        state.cart = [];
        save();
        updateBadge();
        renderPanel();
        Toast.show('🗑️ Cart cleared');
    }

    function updateBadge() {
        const badge = $('#cartBadge');
        const count = getTotalCount();
        badge.textContent = count;

        // Bump animation
        badge.classList.remove('bump');
        void badge.offsetWidth; // reflow
        badge.classList.add('bump');
        setTimeout(() => badge.classList.remove('bump'), 400);
    }

    function renderPanel() {
        const body = $('#cartBody');
        const footer = $('#cartFooter');
        const empty = $('#cartEmpty');
        const count = getTotalCount();

        if (count === 0) {
            body.innerHTML = '';
            body.appendChild(createEmptyState());
            footer.style.display = 'none';
            return;
        }

        footer.style.display = 'block';
        body.innerHTML = '';

        state.cart.forEach(item => {
            const product = PRODUCTS.find(p => p.id === item.id);
            if (!product) return;

            const el = document.createElement('div');
            el.className = 'cart-item';
            el.dataset.id = product.id;
            el.innerHTML = `
        <div class="cart-item-img" aria-hidden="true">${product.emoji}</div>
        <div class="cart-item-info">
          <p class="cart-item-name">${product.name}</p>
          <p class="cart-item-price">${formatPrice(product.price)}</p>
          <div class="cart-item-qty" role="group" aria-label="Quantity for ${product.name}">
            <button class="qty-btn qty-dec" data-id="${product.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-val" aria-live="polite">${item.qty}</span>
            <button class="qty-btn qty-inc" data-id="${product.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${product.id}" aria-label="Remove ${product.name} from cart">✕</button>
      `;

            el.querySelector('.qty-dec').addEventListener('click', () => {
                if (item.qty === 1) {
                    remove(product.id);
                } else {
                    updateQty(product.id, -1);
                }
            });

            el.querySelector('.qty-inc').addEventListener('click', () => updateQty(product.id, 1));
            el.querySelector('.cart-item-remove').addEventListener('click', () => remove(product.id));

            body.appendChild(el);
        });

        const total = getTotalPrice();
        $('#cartSubtotal').textContent = formatPrice(total);
        $('#cartTotal').textContent = formatPrice(total);
    }

    function createEmptyState() {
        const div = document.createElement('div');
        div.className = 'cart-empty';
        div.innerHTML = `
      <div class="empty-icon">🛒</div>
      <p class="empty-title">Your cart is empty</p>
      <p class="empty-sub">Add some products to get started!</p>
      <button class="btn btn-primary" id="cartContinueShopping">Continue Shopping</button>
    `;
        div.querySelector('#cartContinueShopping').addEventListener('click', SidebarCart.close);
        return div;
    }

    function init() {
        load();
        updateBadge();
        renderPanel();

        $('#clearCartBtn').addEventListener('click', () => {
            if (getTotalCount() > 0) clear();
        });

        $('#checkoutBtn').addEventListener('click', () => {
            Toast.show('🎉 Checkout coming soon!');
        });
    }

    return { init, add, remove, updateQty, clear, renderPanel, updateBadge };
})();

/* ==================== CART SIDEBAR ==================== */
const SidebarCart = (() => {
    let isOpen = false;

    function open() {
        isOpen = true;
        const sidebar = $('#cartSidebar');
        sidebar.classList.add('open');
        document.body.style.overflow = 'hidden';
        Cart.renderPanel();
        setTimeout(() => $('#cartClose').focus(), 400);
    }

    function close() {
        isOpen = false;
        const sidebar = $('#cartSidebar');
        sidebar.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(() => $('#cartBtn').focus(), 100);
    }

    function toggle() {
        isOpen ? close() : open();
    }

    function init() {
        $('#cartBtn').addEventListener('click', open);
        $('#cartClose').addEventListener('click', close);
        $('#cartOverlay').addEventListener('click', close);

        // Escape key closes cart
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && isOpen) close();
        });

        // Trap focus inside panel when open
        document.addEventListener('keydown', e => {
            if (!isOpen || e.key !== 'Tab') return;
            const panel = $('.cart-panel');
            const focusable = $$('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])', panel);
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    }

    return { init, open, close, toggle };
})();

/* ==================== TOAST ==================== */
const Toast = (() => {
    let timer = null;

    function show(message, duration = 2800) {
        const el = $('#toast');
        el.textContent = message;

        clearTimeout(timer);
        el.classList.remove('show');
        void el.offsetWidth; // reflow

        el.classList.add('show');
        timer = setTimeout(() => el.classList.remove('show'), duration);
    }

    return { show };
})();

/* ==================== INTERSECTION OBSERVER (animations) ==================== */
function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    $$('.feature-card').forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`;
        observer.observe(el);
    });
}

/* ==================== HERO BUTTON ==================== */
function initHeroScroll() {
    const btn = $('#shopNowBtn');
    if (!btn) return;
    btn.addEventListener('click', e => {
        e.preventDefault();
        const target = $('#products');
        if (target) {
            const top = target.getBoundingClientRect().top + window.scrollY - 80;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
}

/* ==================== INIT ==================== */
document.addEventListener('DOMContentLoaded', () => {
    DarkMode.init();
    Navbar.init();
    Products.init();
    Cart.init();
    SidebarCart.init();
    initScrollAnimations();
    initHeroScroll();

    console.log('%c🛍️ NeoCommerce Loaded', 'color:#6c63ff;font-weight:700;font-size:14px;');
    console.log('%cVanilla JS · CSS Variables · No frameworks', 'color:#9090b0;font-size:11px;');
});
