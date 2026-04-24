// Simple in-memory mock API for local development and tests
const delay = (ms = 120) => new Promise(res => setTimeout(res, ms));
const cloneData = (value) => (
  typeof structuredClone === 'function'
    ? structuredClone(value)
    : JSON.parse(JSON.stringify(value))
);

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Seed data (kept small, mirrors backend seed_data)
const categories = [
  { id: 1, name: 'Pizza', slug: 'pizza' },
  { id: 2, name: 'Burgers', slug: 'burgers' },
  { id: 3, name: 'Sushi', slug: 'sushi' },
  { id: 4, name: 'Pasta', slug: 'pasta' },
  { id: 5, name: 'Soups', slug: 'soups' },
  { id: 6, name: 'Salads', slug: 'salads' },
  { id: 7, name: 'Desserts', slug: 'desserts' }
];

// Aya Restaurant (parent) and branch locations
const restaurants = [
  { id: 1, name: 'Aya Restaurant', slug: slugify('Aya Restaurant'), image: 'https://images.unsplash.com/photo-1541542684-3b5ad3d4f6a2?w=1200&q=80', description: 'Aya Restaurant — a family of specialty branches offering curated menus.' },
  { id: 2, name: 'Aya Restaurant - Burger Branch', slug: slugify('Aya Restaurant - Burger Branch'), image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&q=80', description: 'Burgers crafted to perfection.' },
  { id: 3, name: 'Aya Restaurant - Sushi Branch', slug: slugify('Aya Restaurant - Sushi Branch'), image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80', description: 'Fresh nigiri and rolls.' },
  { id: 4, name: 'Aya Restaurant - Pizza Branch', slug: slugify('Aya Restaurant - Pizza Branch'), image: 'https://images.unsplash.com/photo-1548365328-1f8f3c8bb8f1?w=1200&q=80', description: 'Wood-fired artisan pizzas.' },
  { id: 5, name: 'Aya Restaurant - Pasta Branch', slug: slugify('Aya Restaurant - Pasta Branch'), image: 'https://images.unsplash.com/photo-1521389508051-d7ffb5dc8a5f?w=1200&q=80', description: 'Homemade pastas and sauces.' },
  { id: 6, name: 'Aya Restaurant - Soup Branch', slug: slugify('Aya Restaurant - Soup Branch'), image: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1200&q=80', description: 'Comforting soups and bowls.' },
  { id: 7, name: 'Aya Restaurant - Salad Branch', slug: slugify('Aya Restaurant - Salad Branch'), image: 'https://images.unsplash.com/photo-1523986371872-9d3ba2e2f642?w=1200&q=80', description: 'Fresh garden salads.' },
  { id: 8, name: 'Aya Restaurant - Dessert Branch', slug: slugify('Aya Restaurant - Dessert Branch'), image: 'https://images.unsplash.com/photo-1542826438-56b98d6b5a0d?w=1200&q=80', description: 'Decadent desserts to finish your meal.' }
];

const products = [
  // Burgers
  { id: 1, name: 'Signature Aya Smash', slug: 'signature-aya-smash', description: 'Double smashed patties, house sauce, pickles, and cheddar.', price: 12.5, image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1000&q=80', category: categories[1], restaurant: restaurants[1], stock: 80, is_available: true },
  { id: 2, name: 'Spicy Aya Burger', slug: 'spicy-aya-burger', description: 'Jalapeno, pepper jack, chipotle mayo.', price: 13.5, image: 'https://images.unsplash.com/photo-1550317138-10000687a72b?w=1000&q=80', category: categories[1], restaurant: restaurants[1], stock: 70, is_available: true },

  // Sushi
  { id: 3, name: 'Aya Dragon Roll', slug: 'aya-dragon-roll', description: 'Tempura shrimp, avocado, unagi glaze.', price: 18.0, image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1000&q=80', category: categories[2], restaurant: restaurants[2], stock: 40, is_available: true },
  { id: 4, name: 'Salmon Nigiri (4pc)', slug: 'salmon-nigiri-4pc', description: 'Fresh salmon over sushi rice.', price: 12.0, image: 'https://images.unsplash.com/photo-1562158070-3e9a5b264f2a?w=1000&q=80', category: categories[2], restaurant: restaurants[2], stock: 50, is_available: true },

  // Pizza
  { id: 5, name: 'Truffle Aya Pizza', slug: 'truffle-aya-pizza', description: 'Creamy truffle base with wild mushrooms.', price: 19.99, image: 'https://images.unsplash.com/photo-1548365328-1f8f3c8bb8f1?w=1000&q=80', category: categories[0], restaurant: restaurants[3], stock: 60, is_available: true },
  { id: 6, name: 'Margherita Aya', slug: 'margherita-aya', description: 'Classic margherita with buffalo mozzarella.', price: 14.0, image: 'https://images.unsplash.com/photo-1506354666786-959d6d497f1a?w=1000&q=80', category: categories[0], restaurant: restaurants[3], stock: 100, is_available: true },

  // Pasta
  { id: 7, name: 'Aya Carbonara', slug: 'aya-carbonara', description: 'Pancetta, pecorino, egg yolk.', price: 15.99, image: 'https://images.unsplash.com/photo-1521389508051-d7ffb5dc8a5f?w=1000&q=80', category: categories[3], restaurant: restaurants[4], stock: 40, is_available: true },
  { id: 8, name: 'Spicy Arrabbiata Penne', slug: 'spicy-arrabbiata-penne', description: 'Tomato, chili, garlic, fresh basil.', price: 13.5, image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=1000&q=80', category: categories[3], restaurant: restaurants[4], stock: 50, is_available: true },

  // Soups
  { id: 9, name: 'Aya Tomato Basil Soup', slug: 'aya-tomato-basil-soup', description: 'Creamy tomato soup with fresh basil.', price: 7.5, image: 'https://images.unsplash.com/photo-1543353071-873f17a7a088?w=1000&q=80', category: categories[4], restaurant: restaurants[5], stock: 60, is_available: true },
  { id: 10, name: 'Hearty Chicken Noodle', slug: 'hearty-chicken-noodle', description: 'Comforting chicken noodle soup.', price: 8.5, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&q=80', category: categories[4], restaurant: restaurants[5], stock: 60, is_available: true },

  // Salads
  { id: 11, name: 'Aya Caesar Salad', slug: 'aya-caesar-salad', description: 'Crisp romaine, parmesan, house dressing.', price: 10.5, image: 'https://images.unsplash.com/photo-1523986371872-9d3ba2e2f642?w=1000&q=80', category: categories[5], restaurant: restaurants[6], stock: 60, is_available: true },

  // Desserts
  { id: 12, name: 'Aya Chocolate Lava Cake', slug: 'aya-chocolate-lava-cake', description: 'Warm molten chocolate cake.', price: 8.99, image: 'https://images.unsplash.com/photo-1542826438-56b98d6b5a0d?w=1000&q=80', category: categories[6], restaurant: restaurants[7], stock: 40, is_available: true }
];

// Simple session/cart store
let mockCart = { items: [], total_price: 0 };

// Other in-memory stores
let addresses = [];
let orders = [];
const reviews = {}; // product_slug -> [reviews]
// Pre-seed a demo admin user so the owner can sign in
let users = [
  { id: 9001, email: 'admin@aya.local', username: 'admin', first_name: 'Aya', is_admin: true }
];
let contactMessages = [];
const autoProfile = import.meta.env.VITE_MOCK_AUTO_LOGIN === 'true';
let currentUser = autoProfile ? { id: 1, email: 'demo@feastflow.com', username: 'demo', first_name: 'Demo', phone: '' } : null;

const recalcCart = () => {
  mockCart.total_price = mockCart.items.reduce((s, it) => s + (it.product.price * it.quantity), 0);
};

const respond = (data, wrapResults = false) => {
  const payload = cloneData(data);
  return delay().then(() => ({ data: wrapResults ? { results: payload } : payload }));
};

const findProductBySlug = (slug) => products.find(p => p.slug === slug);

const parseQuery = (url) => {
  const q = url.split('?')[1];
  const params = new URLSearchParams(q || '');
  return params;
};

const mockApi = {
  get: async (url) => {
    if (url.startsWith('products/featured')) {
      return respond(products.slice(0, 4));
    }
    if (url.startsWith('products/')) {
      const parts = url.replace(/^products\//, '').split('?')[0].split('/').filter(Boolean);
      // product detail: products/:slug/
      if (parts.length === 1 && !parts[0].includes('?')) {
        const slug = parts[0].replace(/\/$/, '');
        const p = findProductBySlug(slug);
        return respond(p || null);
      }
      // list
      const params = parseQuery(url);
      let list = products.slice();
      if (params.get('category')) {
        list = list.filter(p => p.category.slug === params.get('category'));
      }
      if (params.get('restaurant')) {
        list = list.filter(p => p.restaurant && p.restaurant.slug === params.get('restaurant'));
      }
      if (params.get('search')) {
        const s = params.get('search').toLowerCase();
        list = list.filter(p => p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s));
      }
      return respond(list, true);
    }

    if (url === 'categories/') {
      return respond(categories);
    }

    if (url === 'restaurants/') {
      return respond(restaurants, true);
    }

    if (url === 'cart/') {
      return respond(mockCart);
    }

    if (url === 'addresses/') {
      return respond(addresses);
    }

    if (url === 'orders/') {
      // return paginated-like structure
      return respond(orders.slice().reverse(), true);
    }

    if (url.startsWith('products/') && url.endsWith('/reviews/')) {
      const slug = url.replace(/^products\//, '').replace(/\/reviews\/$/, '').split('/')[0];
      return respond(reviews[slug] || []);
    }

    if (url === 'profile/') {
      // Prefer an explicit auth token in localStorage (so mock respects explicit login),
      // otherwise fall back to VITE_MOCK_AUTO_LOGIN behavior.
      const token = (typeof window !== 'undefined') ? localStorage.getItem('access_token') : null;
      if (token) {
        if (!currentUser) {
          const stored = (typeof window !== 'undefined') ? localStorage.getItem('mock_user') : null;
          currentUser = stored ? JSON.parse(stored) : { id: Date.now(), email: 'user@feastflow.com', username: 'user' };
        }
        return respond(currentUser);
      }
      if (import.meta.env.VITE_MOCK_AUTO_LOGIN === 'true' && currentUser) {
        return respond(currentUser);
      }
      return respond(null);
    }

    return respond({}, false);
  },

  post: async (url, body) => {
    if (url === 'cart/add/' || url === 'cart/add') {
      const product_id = body.product_id;
      const qty = Number(body.quantity || 1);
      const product = products.find(p => p.id === product_id || String(p.id) === String(product_id));
      if (!product) throw { response: { status: 404, data: { detail: 'Product not found' } } };
      const existing = mockCart.items.find(i => i.product.id === product.id);
      if (existing) existing.quantity += qty; else mockCart.items.push({ id: Date.now(), product: { ...product }, quantity: qty });
      recalcCart();
      return respond(mockCart);
    }

    if (url === 'auth/register/' || url === 'auth/register') {
      const id = Date.now();
      const isAdminEmail = (body.email || '').toLowerCase() === 'admin@aya.local' || (body.email || '').toLowerCase() === 'admin@aya.com';
      const user = { id, email: body.email, username: body.username || body.email.split('@')[0], first_name: body.first_name || '', last_name: body.last_name || '', phone: body.phone || '', is_admin: !!isAdminEmail };
      users.push(user);
      currentUser = user;
      return respond({ access: 'mock_access_token', refresh: 'mock_refresh_token', user });
    }

    if (url === 'auth/login/') {
      // return fake tokens and set current user
      const isAdminEmail = (body.email || '').toLowerCase() === 'admin@aya.local' || (body.email || '').toLowerCase() === 'admin@aya.com';
      currentUser = { id: Date.now(), email: body.email || 'demo@feastflow.com', username: (body.email || 'demo').split('@')[0], first_name: body.first_name || ((body.email || '').split('@')[0] || ''), phone: body.phone || '', is_admin: !!isAdminEmail };
      // keep a record in users for persistence during session
      const existing = users.find(u => u.email === currentUser.email);
      if (!existing) users.push({ id: currentUser.id, email: currentUser.email, username: currentUser.username, first_name: currentUser.first_name, is_admin: currentUser.is_admin });
      return respond({ access: 'mock_access_token', refresh: 'mock_refresh_token', user: currentUser });
    }

    if (url === 'auth/logout/') {
      mockCart = { items: [], total_price: 0 };
      return respond({});
    }

    if (url === 'auth/refresh/') {
      return respond({ access: 'new_mock_access' });
    }

    if (url === 'contact/' || url === 'contact') {
      const id = Date.now();
      const msg = { id, ...body, created_at: new Date().toISOString() };
      contactMessages.push(msg);
      return respond(msg);
    }

    if (url === 'addresses/' || url === 'addresses') {
      const id = Date.now();
      const addr = { id, ...body };
      addresses.push(addr);
      return respond(addr);
    }

    if (url === 'orders/' || url === 'orders') {
      if (!mockCart.items || mockCart.items.length === 0) {
        throw { response: { status: 400, data: { detail: 'Cart is empty' } } };
      }
      const id = Date.now();
      const delivery_fee = 10.0;
      const total_price = mockCart.items.reduce((s, it) => s + it.product.price * it.quantity, 0);
      const order = {
        id,
        user: currentUser,
        items: mockCart.items.map((it, idx) => ({ id: idx + 1, product: it.product, quantity: it.quantity, price: it.product.price })),
        total_price,
        delivery_fee,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      orders.push(order);
      mockCart.items = [];
      recalcCart();
      return respond(order);
    }

    // allow admin product creation via POST to products/
    if (url === 'products/' || url === 'products') {
      // determine current user (in-memory or from localStorage)
      const token = (typeof window !== 'undefined') ? localStorage.getItem('access_token') : null;
      let user = currentUser;
      if (!user && token && typeof window !== 'undefined') {
        const stored = localStorage.getItem('mock_user');
        if (stored) user = JSON.parse(stored);
      }
      if (!user || !user.is_admin) {
        throw { response: { status: 403, data: { detail: 'Admin privileges required' } } };
      }

      // expected body: { name, description, price, image, category_slug, restaurant_slug, stock, is_available }
      const name = body.name;
      if (!name) throw { response: { status: 400, data: { detail: 'Name is required' } } };

      const newId = products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
      let category = null;
      if (body.category_slug) category = categories.find(c => c.slug === body.category_slug);
      if (!category && body.category_id) category = categories.find(c => c.id === Number(body.category_id));
      if (!category) category = categories[0];

      let restaurant = null;
      if (body.restaurant_slug) restaurant = restaurants.find(r => r.slug === body.restaurant_slug);
      if (!restaurant && body.restaurant_id) restaurant = restaurants.find(r => r.id === Number(body.restaurant_id));
      if (!restaurant) restaurant = restaurants[0];

      const slug = body.slug ? body.slug : slugify(name);
      const prod = {
        id: newId,
        name,
        slug,
        description: body.description || '',
        price: Number(body.price || 0),
        image: body.image || '',
        category,
        restaurant,
        stock: Number(body.stock || 0),
        is_available: body.is_available === undefined ? true : !!body.is_available
      };
      products.push(prod);
      return respond(prod);
    }

    if (url.startsWith('products/') && url.endsWith('/reviews/')) {
      // create review for product
      const slug = url.replace(/^products\//, '').replace(/\/reviews\/$/, '').split('/')[0];
      const rid = Date.now();
      const rv = { id: rid, rating: body.rating || 5, comment: body.comment || body.text || '', user: currentUser || { id: 0, name: 'Guest' }, created_at: new Date().toISOString() };
      reviews[slug] = reviews[slug] || [];
      reviews[slug].push(rv);
      return respond(rv);
    }

    return respond({});
  },

  patch: async (url, body) => {
    if (url.startsWith('cart/update/')) {
      const id = url.split('/').filter(Boolean).pop();
      const item = mockCart.items.find(i => String(i.id) === String(id));
      if (!item) throw { response: { status: 404, data: { detail: 'Item not found' } } };
      const qty = Number(body.quantity || 1);
      if (qty <= 0) {
        mockCart.items = mockCart.items.filter(i => i.id !== item.id);
      } else { item.quantity = qty; }
      recalcCart();
      return respond(mockCart);
    }
    return respond({});
  },

  delete: async (url) => {
    if (url.startsWith('cart/remove/')) {
      const parts = url.split('/').filter(Boolean);
      const id = parts[parts.length - 1];
      mockCart.items = mockCart.items.filter(i => String(i.id) !== String(id));
      recalcCart();
      return respond(mockCart);
    }
    if (url === 'cart/clear/' || url === 'cart/clear') {
      mockCart.items = []; recalcCart(); return respond({ detail: 'Cart cleared' });
    }
    return respond({});
  }
};

export default mockApi;
