import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  image: '',
  category_slug: '',
  restaurant_slug: '',
  stock: 10,
  is_available: true,
};

const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

const Admin = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null); // null = adding new, else = editing slug
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success'); // 'success' | 'error'
  const [imagePreview, setImagePreview] = useState('');
  const [imageName, setImageName] = useState('');
  const [activeTab, setActiveTab] = useState('add'); // 'add' | 'manage' | 'discounts'

  // Discount codes state
  const [discounts, setDiscounts] = useState([]);
  const [discountForm, setDiscountForm] = useState({ code: '', discount_type: 'percent', value: '', active: true, usage_limit: '' });
  const [discountMsg, setDiscountMsg] = useState('');
  const [discountMsgType, setDiscountMsgType] = useState('success');

  const fetchProducts = () => {
    api.get('products/?page_size=100').then(res => {
      const data = res.data?.results || res.data;
      setProducts(Array.isArray(data) ? data : []);
    }).catch(() => setProducts([]));
  };

  const fetchDiscounts = () => {
    api.get('discount-codes/').then(res => {
      const data = res.data?.results || res.data;
      setDiscounts(Array.isArray(data) ? data : []);
    }).catch(() => setDiscounts([]));
  };

  useEffect(() => {
    if (!user || !user.is_admin) {
      navigate('/');
      return;
    }

    api.get('categories/').then(res => {
      const data = res.data?.results || res.data;
      setCategories(Array.isArray(data) ? data : []);
    }).catch(() => setCategories([]));

    api.get('restaurants/').then(res => {
      const data = res.data?.results || res.data;
      setRestaurants(Array.isArray(data) ? data : []);
    }).catch(() => setRestaurants([]));

    fetchProducts();
    fetchDiscounts();
  }, [user, navigate]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    });
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setForm(f => ({ ...f, image: '' }));
      setImagePreview('');
      setImageName('');
      return;
    }
    try {
      const encoded = await fileToBase64(file);
      setForm(f => ({ ...f, image: encoded }));
      setImagePreview(encoded);
      setImageName(file.name);
    } catch (err) {
      setMessage(err.message || 'Failed to load image.');
      setMessageType('error');
    }
  };

  const startEdit = (product) => {
    setEditingId(product.slug);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      image: product.image || '',
      category_slug: product.category?.slug || '',
      restaurant_slug: product.restaurant?.slug || '',
      stock: product.stock,
      is_available: product.is_available,
    });
    setImagePreview(product.image || '');
    setImageName('');
    setMessage('');
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImagePreview('');
    setImageName('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (editingId) {
        // Update existing product — use PATCH with only changed fields
        const payload = { ...form };
        // Don't send image if not changed (still a URL)
        if (payload.image && !payload.image.startsWith('data:image')) {
          delete payload.image;
        }
        await api.patch(`products/${editingId}/`, payload);
        setMessage(`✅ Product updated successfully!`);
      } else {
        const res = await api.post('products/', form);
        setMessage(`✅ Product added: ${res.data.name}`);
      }
      setMessageType('success');
      resetForm();
      fetchProducts();
    } catch (err) {
      const errorData = err.response?.data;
      let errorMsg = 'Failed. Please check all fields.';
      if (errorData) {
        if (errorData.detail) errorMsg = errorData.detail;
        else if (typeof errorData === 'object') {
          const firstKey = Object.keys(errorData)[0];
          errorMsg = Array.isArray(errorData[firstKey])
            ? `${firstKey}: ${errorData[firstKey][0]}`
            : errorMsg;
        }
      }
      setMessage(errorMsg);
      setMessageType('error');
    }
    setLoading(false);
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`products/${slug}/`);
      setMessage('✅ Product deleted.');
      setMessageType('success');
      fetchProducts();
    } catch {
      setMessage('❌ Failed to delete product.');
      setMessageType('error');
    }
  };

  // Tab styles
  const tabStyle = (tab) => ({
    padding: '0.75rem 2rem',
    borderRadius: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    border: 'none',
    background: activeTab === tab ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
    color: activeTab === tab ? 'white' : 'var(--text-muted)',
    transition: 'all 0.2s',
  });

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🍽️ Admin Dashboard</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Manage all dishes across every Aya's Restaurant branch.
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <button style={tabStyle('add')} onClick={() => { setActiveTab('add'); resetForm(); }}>
          {editingId ? '✏️ Edit Dish' : '➕ Add Dish'}
        </button>
        <button style={tabStyle('manage')} onClick={() => { setActiveTab('manage'); resetForm(); }}>
          📋 All Dishes ({products.length})
        </button>
        <button style={tabStyle('discounts')} onClick={() => { setActiveTab('discounts'); resetForm(); }}>
          🎫 Discount Codes ({discounts.length})
        </button>
      </div>

      {/* Message */}
      {message && (
        <div style={{
          padding: '1rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          background: messageType === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
          color: messageType === 'success' ? '#22c55e' : 'var(--error)',
          border: `1px solid ${messageType === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
        }}>
          {message}
        </div>
      )}

      {/* ── Add / Edit Form ── */}
      {activeTab === 'add' && (
        <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '2rem', maxWidth: 760, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>{editingId ? `Editing: ${form.name}` : 'New Dish'}</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Dish Name *</label>
              <input name="name" placeholder="e.g. Aya Special Burger" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Price ($) *</label>
              <input name="price" type="number" step="0.01" placeholder="12.99" value={form.price} onChange={handleChange} required />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Description</label>
            <textarea name="description" placeholder="Describe the dish..." value={form.description} onChange={handleChange} rows={3} style={{ resize: 'vertical' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Category *</label>
              <select name="category_slug" value={form.category_slug} onChange={handleChange} required>
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Restaurant Branch *</label>
              <select name="restaurant_slug" value={form.restaurant_slug} onChange={handleChange} required>
                <option value="">Select branch</option>
                {restaurants.map(r => <option key={r.id} value={r.slug}>{r.name}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Stock</label>
              <input name="stock" type="number" value={form.stock} onChange={handleChange} min={0} />
            </div>
            <div style={{ paddingTop: '1.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                <input type="checkbox" name="is_available" checked={form.is_available} onChange={handleChange} style={{ width: 18, height: 18 }} />
                <span>Available for ordering</span>
              </label>
            </div>
          </div>

          {/* Image Upload */}
          <div className="glass-card" style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem' }}>Dish Image</label>
            <input type="file" accept="image/*" onChange={handleImageSelect} />
            {imageName && <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--primary)' }}>Selected: {imageName}</p>}
            {imagePreview && (
              <div style={{ marginTop: '1rem', borderRadius: '12px', overflow: 'hidden', maxHeight: 200, border: '1px solid var(--border-color)' }}>
                <img src={imagePreview} alt="preview" style={{ width: '100%', height: 200, objectFit: 'cover' }} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <button className="btn-primary" type="submit" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Saving...' : (editingId ? '💾 Save Changes' : '➕ Add Dish')}
            </button>
            {editingId && (
              <button className="btn-outline" type="button" onClick={resetForm}>Cancel Edit</button>
            )}
            <button className="btn-outline" type="button" onClick={() => navigate('/')}>Back to Home</button>
          </div>
        </form>
      )}

      {/* ── Manage All Dishes Tab ── */}
      {activeTab === 'manage' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {products.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No products found. Add some first!</p>
            ) : products.map(product => (
              <div key={product.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{product.name}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{product.restaurant?.name}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>${product.price}</span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ background: 'rgba(255,107,53,0.1)', color: 'var(--primary)', padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.75rem' }}>
                    {product.category?.name}
                  </span>
                  <span style={{ background: product.is_available ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: product.is_available ? '#22c55e' : 'var(--error)', padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.75rem' }}>
                    {product.is_available ? '✓ Available' : '✗ Unavailable'}
                  </span>
                  <span style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', padding: '0.2rem 0.6rem', borderRadius: 20, fontSize: '0.75rem' }}>
                    Stock: {product.stock}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: 'auto' }}>
                  <button
                    className="btn-outline"
                    style={{ flex: 1, padding: '0.6rem' }}
                    onClick={() => startEdit(product)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    style={{ flex: 1, padding: '0.6rem', borderRadius: '10px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}
                    onClick={() => handleDelete(product.slug)}
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Discount Codes Tab ── */}
      {activeTab === 'discounts' && (
        <div style={{ maxWidth: 800 }}>
          {/* Existing codes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
            {discountMsg && (
              <div style={{ padding: '0.875rem 1rem', borderRadius: '12px', background: discountMsgType === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: discountMsgType === 'success' ? '#22c55e' : 'var(--error)', border: `1px solid ${discountMsgType === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                {discountMsg}
              </div>
            )}

            {discounts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No discount codes yet. Create one below!</p>
            ) : discounts.map(dc => (
              <div key={dc.id} className="glass-card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)', letterSpacing: '0.08em' }}>{dc.code}</span>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0.2rem 0 0' }}>
                    {dc.discount_type === 'percent' ? `${dc.value}% off` : `$${dc.value} off`}
                    {dc.usage_limit ? ` · Used ${dc.used_count}/${dc.usage_limit} times` : ` · Used ${dc.used_count} times`}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <span style={{ padding: '0.3rem 0.8rem', borderRadius: 20, fontSize: '0.8rem', fontWeight: 600, background: dc.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: dc.active ? '#22c55e' : 'var(--error)' }}>
                    {dc.active ? '✓ Active' : '✗ Inactive'}
                  </span>
                  <button
                    className="btn-outline"
                    style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                    onClick={async () => {
                      try {
                        await api.patch(`discount-codes/${dc.code}/`, { active: !dc.active });
                        setDiscountMsg(`✅ Code ${dc.code} ${dc.active ? 'deactivated' : 'activated'}.`);
                        setDiscountMsgType('success');
                        fetchDiscounts();
                      } catch {
                        setDiscountMsg('❌ Failed to update code.');
                        setDiscountMsgType('error');
                      }
                      setTimeout(() => setDiscountMsg(''), 3000);
                    }}
                  >
                    {dc.active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    style={{ padding: '0.4rem 1rem', borderRadius: '10px', border: '1px solid rgba(239,68,68,0.4)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
                    onClick={async () => {
                      if (!window.confirm(`Delete code ${dc.code}?`)) return;
                      try {
                        await api.delete(`discount-codes/${dc.code}/`);
                        setDiscountMsg(`✅ Code ${dc.code} deleted.`);
                        setDiscountMsgType('success');
                        fetchDiscounts();
                      } catch {
                        setDiscountMsg('❌ Failed to delete.');
                        setDiscountMsgType('error');
                      }
                      setTimeout(() => setDiscountMsg(''), 3000);
                    }}
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Create new code */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem' }}>➕ Create New Discount Code</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Code Name *</label>
                <input placeholder="e.g. SUMMER25" value={discountForm.code} onChange={e => setDiscountForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Type *</label>
                <select value={discountForm.discount_type} onChange={e => setDiscountForm(f => ({ ...f, discount_type: e.target.value }))}>
                  <option value="percent">Percent (%) off</option>
                  <option value="fixed">Fixed ($) amount off</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{discountForm.discount_type === 'percent' ? 'Percentage (0-100)' : 'Amount ($)'} *</label>
                <input type="number" placeholder={discountForm.discount_type === 'percent' ? '50' : '10.00'} step={discountForm.discount_type === 'percent' ? '1' : '0.01'} value={discountForm.value} onChange={e => setDiscountForm(f => ({ ...f, value: e.target.value }))} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Usage Limit (optional)</label>
                <input type="number" placeholder="e.g. 100 (blank = unlimited)" value={discountForm.usage_limit} onChange={e => setDiscountForm(f => ({ ...f, usage_limit: e.target.value }))} />
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={discountForm.active} onChange={e => setDiscountForm(f => ({ ...f, active: e.target.checked }))} style={{ width: 18, height: 18 }} />
              <span>Active (users can apply this code immediately)</span>
            </label>
            <button
              className="btn-primary"
              onClick={async () => {
                if (!discountForm.code || !discountForm.value) {
                  setDiscountMsg('❌ Code name and value are required.');
                  setDiscountMsgType('error');
                  return;
                }
                try {
                  const payload = { code: discountForm.code, discount_type: discountForm.discount_type, value: discountForm.value, active: discountForm.active };
                  if (discountForm.usage_limit) payload.usage_limit = parseInt(discountForm.usage_limit);
                  await api.post('discount-codes/', payload);
                  setDiscountMsg(`✅ Code "${discountForm.code}" created successfully!`);
                  setDiscountMsgType('success');
                  setDiscountForm({ code: '', discount_type: 'percent', value: '', active: true, usage_limit: '' });
                  fetchDiscounts();
                } catch (err) {
                  const d = err.response?.data;
                  setDiscountMsg('❌ ' + (d?.code?.[0] || d?.detail || 'Failed to create code.'));
                  setDiscountMsgType('error');
                }
                setTimeout(() => setDiscountMsg(''), 4000);
              }}
            >
              🎫 Create Code
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
