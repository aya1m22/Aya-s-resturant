import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { resolveImageUrl } from '../utils/images';

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

const emptyDishForm = { name: '', description: '', price: '', image: '', category_slug: '', restaurant_slug: '', stock: 10, is_available: true };
const emptyRestForm = { name: '', description: '', email: '', delivery_time: '30-45 min', delivery_fee: 0, image: '', is_active: true };
const emptyPalletForm = { name: '', description: '', restaurant_id: '', price: '', product_ids: [] };
const emptyDiscountForm = { code: '', discount_type: 'percent', value: '', active: true, usage_limit: '' };

const Admin = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('orders'); 

  const [categories, setCategories] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pallets, setPallets] = useState([]);
  const [discounts, setDiscounts] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const [dishForm, setDishForm] = useState(emptyDishForm);
  const [editingDishId, setEditingDishId] = useState(null);
  const [dishImagePreview, setDishImagePreview] = useState('');

  const [restForm, setRestForm] = useState(emptyRestForm);
  const [editingRestId, setEditingRestId] = useState(null);
  const [restImagePreview, setRestImagePreview] = useState('');

  const [palletForm, setPalletForm] = useState(emptyPalletForm);
  const [editingPalletId, setEditingPalletId] = useState(null);

  const [discountForm, setDiscountForm] = useState(emptyDiscountForm);

  const fetchData = () => {
    api.get('categories/').then(res => setCategories(res.data?.results || res.data)).catch(() => {});
    api.get('restaurants/').then(res => setRestaurants(res.data?.results || res.data)).catch(() => {});
    api.get('products/?page_size=100').then(res => setProducts(res.data?.results || res.data)).catch(() => {});
    api.get('orders/').then(res => setOrders(res.data?.results || res.data)).catch(() => {});
    api.get('pallets/').then(res => setPallets(res.data?.results || res.data)).catch(() => {});
    api.get('discount-codes/').then(res => setDiscounts(res.data?.results || res.data)).catch(() => {});
  };

  useEffect(() => {
    if (!user || !user.is_admin) {
      navigate('/');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const showMessage = (msg, type='success') => {
    setMessage(msg); setMessageType(type);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleImageSelect = async (e, setForm, setPreview) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const encoded = await fileToBase64(file);
      setForm(f => ({ ...f, image: encoded }));
      setPreview(encoded);
    } catch (err) {
      showMessage('Failed to load image.', 'error');
    }
  };

  const handleDishSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingDishId) {
        const payload = { ...dishForm };
        if (payload.image && !payload.image.startsWith('data:image')) delete payload.image;
        await api.patch(`products/${editingDishId}/`, payload);
        showMessage('✅ Dish updated successfully!');
      } else {
        await api.post('products/', dishForm);
        showMessage('✅ Dish added!');
      }
      setDishForm(emptyDishForm); setEditingDishId(null); setDishImagePreview('');
      fetchData();
    } catch (err) { showMessage('❌ Failed to save dish.', 'error'); }
    setLoading(false);
  };

  const handleDeleteDish = async (slug) => {
    if (!window.confirm('Delete this dish?')) return;
    try { await api.delete(`products/${slug}/`); showMessage('✅ Dish deleted.'); fetchData(); } 
    catch { showMessage('❌ Failed to delete dish.', 'error'); }
  };

  const handleRestSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingRestId) {
        const payload = { ...restForm };
        if (payload.image && !payload.image.startsWith('data:image')) delete payload.image;
        await api.patch(`restaurants/${editingRestId}/`, payload);
        showMessage('✅ Restaurant updated successfully!');
      } else {
        await api.post('restaurants/', restForm);
        showMessage('✅ Restaurant added!');
      }
      setRestForm(emptyRestForm); setEditingRestId(null); setRestImagePreview('');
      fetchData();
    } catch (err) { showMessage('❌ Failed to save restaurant.', 'error'); }
    setLoading(false);
  };

  const handleDeleteRest = async (id) => {
    if (!window.confirm('Delete this restaurant?')) return;
    try { await api.delete(`restaurants/${id}/`); showMessage('✅ Restaurant deleted.'); fetchData(); } 
    catch { showMessage('❌ Failed to delete restaurant.', 'error'); }
  };

  const handlePalletSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...palletForm };
      if (!payload.product_ids || payload.product_ids.length === 0) {
        showMessage('❌ Please select at least one product.', 'error');
        setLoading(false); return;
      }
      if (editingPalletId) {
        await api.patch(`pallets/${editingPalletId}/`, payload);
        showMessage('✅ Pallet updated successfully!');
      } else {
        await api.post('pallets/', payload);
        showMessage('✅ Pallet added!');
      }
      setPalletForm(emptyPalletForm); setEditingPalletId(null);
      fetchData();
    } catch (err) { showMessage('❌ Failed to save pallet.', 'error'); }
    setLoading(false);
  };

  const handleDeletePallet = async (slug) => {
    if (!window.confirm('Delete this pallet?')) return;
    try { await api.delete(`pallets/${slug}/`); showMessage('✅ Pallet deleted.'); fetchData(); } 
    catch { showMessage('❌ Failed to delete pallet.', 'error'); }
  };

  const handleDiscountSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...discountForm, code: discountForm.code.toUpperCase() };
      if (payload.usage_limit) payload.usage_limit = parseInt(payload.usage_limit);
      else delete payload.usage_limit;
      await api.post('discount-codes/', payload);
      showMessage(`✅ Code "${payload.code}" created successfully!`);
      setDiscountForm(emptyDiscountForm);
      fetchData();
    } catch (err) { showMessage('❌ Failed to create code.', 'error'); }
    setLoading(false);
  };

  const getImageUrl = (item, type) => {
    if (item?.image) return resolveImageUrl(item.image);
    if (type === 'restaurant') return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80';
    const catName = (item?.category?.name || item?.name || '').toLowerCase();
    const name = (item?.name || '').toLowerCase();
    if (catName.includes('pizza') || name.includes('pizza')) return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80';
    if (catName.includes('burger') || name.includes('burger')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80';
    if (catName.includes('sushi') || name.includes('sushi')) return 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80';
    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80';
  };

  const tabStyle = (tab) => ({
    padding: '0.75rem 1.5rem', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', border: 'none',
    background: activeTab === tab ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
    color: activeTab === tab ? 'white' : 'var(--text-muted)', transition: 'all 0.2s',
  });

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🍽️ Admin Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Manage restaurants, dishes, pallets, and view orders.</p>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button style={tabStyle('orders')} onClick={() => setActiveTab('orders')}>🛒 Orders ({orders.length})</button>
        <button style={tabStyle('manage_dishes')} onClick={() => setActiveTab('manage_dishes')}>📋 Dishes ({products.length})</button>
        <button style={tabStyle('add_dish')} onClick={() => { setActiveTab('add_dish'); setEditingDishId(null); setDishForm(emptyDishForm); }}>➕ Add Dish</button>
        <button style={tabStyle('restaurants')} onClick={() => { setActiveTab('restaurants'); setEditingRestId(null); setRestForm(emptyRestForm); }}>🏪 Restaurants</button>
        <button style={tabStyle('pallets')} onClick={() => { setActiveTab('pallets'); setEditingPalletId(null); setPalletForm(emptyPalletForm); }}>📦 Pallets</button>
        <button style={tabStyle('discounts')} onClick={() => setActiveTab('discounts')}>🎫 Discounts</button>
      </div>

      {message && (
        <div style={{ padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem',
          background: messageType === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
          color: messageType === 'success' ? '#22c55e' : 'var(--error)',
        }}>{message}</div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No orders found.</p> : orders.map(order => (
            <div key={order.id} className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>Order #{order.id} <span style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>({order.status})</span></h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Date: {new Date(order.created_at).toLocaleString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h3 style={{ margin: 0 }}>${order.grand_total}</h3>
                  {parseFloat(order.discount_amount) > 0 && <span style={{ color: '#22c55e', fontSize: '0.85rem' }}>Discount: -${order.discount_amount}</span>}
                </div>
              </div>
              
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                <p><strong>Customer:</strong> {order.address?.user?.email || 'N/A'}</p>
                <p><strong>Phone:</strong> {order.address?.phone || 'N/A'}</p>
                <p><strong>Address:</strong> {order.address?.street}, {order.address?.city}</p>
                {order.notes && <p><strong>Notes:</strong> {order.notes}</p>}
              </div>

              <div>
                <h4 style={{ marginBottom: '0.5rem' }}>Items:</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {order.items?.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                      <span>{item.quantity}x {item.product?.name || 'Deleted Product'}</span>
                      <span>${(item.quantity * parseFloat(item.price)).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT DISH TAB */}
      {activeTab === 'add_dish' && (
        <form onSubmit={handleDishSubmit} className="glass-card" style={{ padding: '2rem', maxWidth: 760, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2>{editingDishId ? `Editing Dish` : 'New Dish'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Dish Name *</label>
              <input name="name" value={dishForm.name} onChange={e => setDishForm({...dishForm, name: e.target.value})} required />
            </div>
            <div>
              <label>Price ($) *</label>
              <input name="price" type="number" step="0.01" value={dishForm.price} onChange={e => setDishForm({...dishForm, price: e.target.value})} required />
            </div>
          </div>
          <div>
            <label>Description</label>
            <textarea name="description" value={dishForm.description} onChange={e => setDishForm({...dishForm, description: e.target.value})} rows={3} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Category *</label>
              <select name="category_slug" value={dishForm.category_slug} onChange={e => setDishForm({...dishForm, category_slug: e.target.value})} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label>Restaurant Branch *</label>
              <select name="restaurant_slug" value={dishForm.restaurant_slug} onChange={e => setDishForm({...dishForm, restaurant_slug: e.target.value})} required>
                <option value="">Select branch</option>
                {restaurants.map(r => <option key={r.id} value={r.slug}>{r.name}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label>Stock</label>
              <input name="stock" type="number" value={dishForm.stock} onChange={e => setDishForm({...dishForm, stock: e.target.value})} min={0} />
            </div>
            <div style={{ paddingTop: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={dishForm.is_available} onChange={e => setDishForm({...dishForm, is_available: e.target.checked})} style={{ width: 18, height: 18 }} />
                <span>Available for ordering</span>
              </label>
            </div>
          </div>
          <div className="glass-card" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)' }}>
            <label>Dish Image</label>
            <input type="file" accept="image/*" onChange={(e) => handleImageSelect(e, setDishForm, setDishImagePreview)} />
            {dishImagePreview && <img src={dishImagePreview} alt="preview" style={{ marginTop: '1rem', width: '100%', height: 200, objectFit: 'cover', borderRadius: 12 }} />}
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : '💾 Save Dish'}</button>
        </form>
      )}

      {/* MANAGE DISHES */}
      {activeTab === 'manage_dishes' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {products.map(product => (
            <div key={product.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ height: '140px', backgroundImage: `url(${getImageUrl(product)})`, backgroundSize: 'cover', backgroundPosition: 'center', borderRadius: 8 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0 }}>{product.name}</h3>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${product.price}</span>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{product.restaurant?.name} | {product.category?.name}</span>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                <button className="btn-outline" style={{ flex: 1 }} onClick={() => {
                  setEditingDishId(product.slug);
                  setDishForm({
                    name: product.name, description: product.description || '', price: product.price,
                    image: product.image || '', category_slug: product.category?.slug || '',
                    restaurant_slug: product.restaurant?.slug || '', stock: product.stock, is_available: product.is_available
                  });
                  setDishImagePreview(product.image || '');
                  setActiveTab('add_dish');
                  window.scrollTo(0,0);
                }}>✏️ Edit</button>
                <button style={{ flex: 1, border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '10px' }} onClick={() => handleDeleteDish(product.slug)}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESTAURANTS TAB */}
      {activeTab === 'restaurants' && (
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <form onSubmit={handleRestSubmit} className="glass-card" style={{ padding: '2rem', flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2>{editingRestId ? 'Edit Restaurant' : '➕ Add Restaurant'}</h2>
            <div><label>Name *</label><input value={restForm.name} onChange={e=>setRestForm({...restForm, name: e.target.value})} required /></div>
            <div><label>Description</label><textarea value={restForm.description} onChange={e=>setRestForm({...restForm, description: e.target.value})} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><label>Delivery Time</label><input value={restForm.delivery_time} onChange={e=>setRestForm({...restForm, delivery_time: e.target.value})} placeholder="30-45 min" /></div>
              <div><label>Delivery Fee ($)</label><input type="number" step="0.01" value={restForm.delivery_fee} onChange={e=>setRestForm({...restForm, delivery_fee: e.target.value})} /></div>
            </div>
            <div>
              <label>Image</label>
              <input type="file" accept="image/*" onChange={(e) => handleImageSelect(e, setRestForm, setRestImagePreview)} />
              {restImagePreview && <img src={restImagePreview} alt="preview" style={{ marginTop: '1rem', width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }} />}
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : '💾 Save Restaurant'}</button>
          </form>

          <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {restaurants.map(rest => (
              <div key={rest.id} className="glass-card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ width: 60, height: 60, backgroundImage: `url(${getImageUrl(rest, 'restaurant')})`, backgroundSize: 'cover', borderRadius: 8 }} />
                  <div>
                    <h3 style={{ margin: 0 }}>{rest.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{rest.delivery_time} • ${rest.delivery_fee} fee</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn-outline" onClick={() => {
                    setEditingRestId(rest.id);
                    setRestForm({ name: rest.name, description: rest.description, email: rest.email||'', delivery_time: rest.delivery_time, delivery_fee: rest.delivery_fee, image: rest.image||'', is_active: rest.is_active });
                    setRestImagePreview(rest.image||'');
                  }}>✏️ Edit</button>
                  <button style={{ padding: '0.6rem 1rem', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '10px' }} onClick={() => handleDeleteRest(rest.id)}>🗑 Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PALLETS TAB */}
      {activeTab === 'pallets' && (
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <form onSubmit={handlePalletSubmit} className="glass-card" style={{ padding: '2rem', flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2>{editingPalletId ? 'Edit Pallet' : '➕ Add Pallet'}</h2>
            <div><label>Name *</label><input value={palletForm.name} onChange={e=>setPalletForm({...palletForm, name: e.target.value})} required /></div>
            <div><label>Description</label><textarea value={palletForm.description} onChange={e=>setPalletForm({...palletForm, description: e.target.value})} /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><label>Price ($) *</label><input type="number" step="0.01" value={palletForm.price} onChange={e=>setPalletForm({...palletForm, price: e.target.value})} required /></div>
              <div>
                <label>Restaurant *</label>
                <select value={palletForm.restaurant_id} onChange={e=>setPalletForm({...palletForm, restaurant_id: e.target.value})} required>
                  <option value="">Select</option>
                  {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label>Select Products for Pallet *</label>
              <div style={{ maxHeight: 200, overflowY: 'auto', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                {products.filter(p => !palletForm.restaurant_id || p.restaurant?.id == palletForm.restaurant_id).map(p => (
                  <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={palletForm.product_ids.includes(p.id)} onChange={e => {
                      const ids = e.target.checked ? [...palletForm.product_ids, p.id] : palletForm.product_ids.filter(id => id !== p.id);
                      setPalletForm({...palletForm, product_ids: ids});
                    }} />
                    {p.name} (${p.price})
                  </label>
                ))}
                {products.length === 0 && <span style={{color:'var(--text-muted)'}}>No products found.</span>}
              </div>
            </div>
            <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : '💾 Save Pallet'}</button>
          </form>

          <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pallets.map(pallet => (
              <div key={pallet.id} className="glass-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0 }}>{pallet.name}</h3>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${pallet.price}</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{pallet.restaurant?.name}</p>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {pallet.products?.map(p => (
                    <span key={p.id} style={{ background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.5rem', borderRadius: 12, fontSize: '0.8rem' }}>{p.name}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                  <button className="btn-outline" onClick={() => {
                    setEditingPalletId(pallet.slug);
                    setPalletForm({ name: pallet.name, description: pallet.description, restaurant_id: pallet.restaurant?.id||'', price: pallet.price, product_ids: pallet.products?.map(p=>p.id)||[] });
                  }}>✏️ Edit</button>
                  <button style={{ padding: '0.6rem 1rem', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '10px' }} onClick={() => handleDeletePallet(pallet.slug)}>🗑 Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DISCOUNTS TAB */}
      {activeTab === 'discounts' && (
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <form onSubmit={handleDiscountSubmit} className="glass-card" style={{ padding: '2rem', flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2>➕ Add Discount Code</h2>
            <div><label>Code *</label><input value={discountForm.code} onChange={e=>setDiscountForm({...discountForm, code: e.target.value.toUpperCase()})} placeholder="SUMMER20" required /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><label>Type *</label><select value={discountForm.discount_type} onChange={e=>setDiscountForm({...discountForm, discount_type: e.target.value})}><option value="percent">Percent (%)</option><option value="fixed">Fixed ($)</option></select></div>
              <div><label>Value *</label><input type="number" step="0.01" value={discountForm.value} onChange={e=>setDiscountForm({...discountForm, value: e.target.value})} required /></div>
            </div>
            <div><label>Usage Limit</label><input type="number" value={discountForm.usage_limit} onChange={e=>setDiscountForm({...discountForm, usage_limit: e.target.value})} placeholder="Unlimited" /></div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}><input type="checkbox" checked={discountForm.active} onChange={e=>setDiscountForm({...discountForm, active: e.target.checked})} style={{ width: 18, height: 18 }} /> Active</label>
            <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : '🎫 Create Code'}</button>
          </form>

          <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {discounts.map(dc => (
              <div key={dc.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ margin: 0, color: 'var(--primary)', letterSpacing: '0.05em' }}>{dc.code}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                    {dc.discount_type === 'percent' ? `${dc.value}% off` : `$${dc.value} off`} • Used: {dc.used_count}{dc.usage_limit ? `/${dc.usage_limit}` : ''}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', borderRadius: 12, background: dc.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: dc.active ? '#22c55e' : '#ef4444' }}>
                    {dc.active ? 'Active' : 'Inactive'}
                  </span>
                  <button style={{ padding: '0.5rem', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '8px' }} onClick={async () => {
                    if (!window.confirm('Delete discount?')) return;
                    await api.delete(`discount-codes/${dc.code}/`); fetchData();
                  }}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default Admin;
