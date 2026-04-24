import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
  const { cart, fetchCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home', street: '', city: 'Beirut', phone: '', country: 'Lebanon' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Discounts
  const [availableDiscounts, setAvailableDiscounts] = useState([]);
  const [discountCode, setDiscountCode] = useState('');
  const [discountPreview, setDiscountPreview] = useState({ amount: 0, code: null, label: '' });
  const [discountError, setDiscountError] = useState('');
  const [applyingDiscount, setApplyingDiscount] = useState(false);

  useEffect(() => {
    if (!user) {
      const wantsToLogin = window.confirm('You must be signed in to place an order. Would you like to go to the login page?');
      navigate(wantsToLogin ? '/login' : '/cart');
      return;
    }
    if (cart.items.length === 0) {
      navigate('/cart');
      return;
    }

    // Fetch saved addresses
    api.get('addresses/').then(res => {
      const list = res.data?.results || res.data || [];
      setAddresses(list);
      if (list.length > 0) setSelectedAddress(list[0].id);
      else setShowNewAddress(true);
    }).catch(() => setShowNewAddress(true));

    // Fetch available discount codes to show the user
    api.get('discount-codes/').then(res => {
      const data = res.data?.results || res.data || [];
      setAvailableDiscounts(Array.isArray(data) ? data.filter(d => d.active) : []);
    }).catch(() => setAvailableDiscounts([]));
  }, [user, cart.items.length, navigate]);

  const handleApplyDiscount = async (codeToApply) => {
    const code = (codeToApply || discountCode || '').trim().toUpperCase();
    if (!code) {
      setDiscountPreview({ amount: 0, code: null, label: '' });
      return;
    }
    setApplyingDiscount(true);
    setDiscountError('');
    try {
      const res = await api.get(`discount-codes/${encodeURIComponent(code)}/`);
      const dc = res.data;
      const subtotal = parseFloat(cart.total_price || 0);
      let amount = 0;
      if (dc.discount_type === 'percent') {
        amount = (parseFloat(dc.value) / 100) * subtotal;
      } else {
        amount = parseFloat(dc.value);
      }
      if (amount > subtotal) amount = subtotal;
      const label = dc.discount_type === 'percent'
        ? `${dc.value}% off`
        : `$${dc.value} off`;
      setDiscountPreview({ amount, code: dc.code, label });
      setDiscountCode(dc.code);
    } catch {
      setDiscountPreview({ amount: 0, code: null, label: '' });
      setDiscountError('❌ Invalid or expired discount code');
      setTimeout(() => setDiscountError(''), 3000);
    }
    setApplyingDiscount(false);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    let addressId = selectedAddress;
    try {
      if (showNewAddress) {
        if (!newAddress.street || !newAddress.phone) {
          setError('Please fill in your street address and phone number.');
          setLoading(false);
          return;
        }
        const res = await api.post('addresses/', newAddress);
        addressId = res.data.id;
      }
      const payload = { address_id: addressId, notes: '' };
      if (discountPreview?.code) payload.discount_code = discountPreview.code;

      await api.post('orders/', payload);
      await fetchCart();
      alert(`✅ Order placed successfully!\n\nA confirmation email has been sent to:\n${user.email}\n\nThank you for choosing FeastFlow! 🍕`);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to place order. Please check your info and try again.');
    }
    setLoading(false);
  };

  if (!user || cart.items.length === 0) return null;

  const subtotal = parseFloat(cart.total_price || 0);
  const deliveryFee = 10;
  const discount = discountPreview?.amount || 0;
  const grandTotal = subtotal - discount + deliveryFee;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '900px' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Checkout</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Almost there! Complete your order below.
      </p>

      {error && (
        <div style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: 'var(--error)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid rgba(239,68,68,0.3)' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem', alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* ── Delivery Address ── */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              📍 Delivery Address
            </h2>

            {addresses.length > 0 && !showNewAddress && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                {addresses.map(addr => (
                  <label key={addr.id} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '1rem', border: `1px solid ${selectedAddress === addr.id ? 'var(--primary)' : 'var(--border-color)'}`,
                    borderRadius: '12px', cursor: 'pointer',
                    background: selectedAddress === addr.id ? 'rgba(255,107,53,0.07)' : 'transparent',
                    transition: 'all 0.2s',
                  }}>
                    <input type="radio" name="address" checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} />
                    <div>
                      <strong>{addr.label}</strong>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>{addr.street}, {addr.city} · 📞 {addr.phone}</p>
                    </div>
                  </label>
                ))}
                <button onClick={() => setShowNewAddress(true)} className="btn-outline" style={{ marginTop: '0.5rem' }}>
                  + Add New Address
                </button>
              </div>
            )}

            {showNewAddress && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                <input type="text" placeholder="Label (e.g. Home, Office)" value={newAddress.label} onChange={e => setNewAddress({ ...newAddress, label: e.target.value })} />
                <input type="text" placeholder="Street Address *" value={newAddress.street} onChange={e => setNewAddress({ ...newAddress, street: e.target.value })} required />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                  <select value={newAddress.city} onChange={e => setNewAddress({ ...newAddress, city: e.target.value })}>
                    {['Beirut', 'Tripoli', 'Sidon', 'Tyre', 'Zahle', 'Byblos', 'Jounieh'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input type="text" placeholder="Phone Number *" value={newAddress.phone} onChange={e => setNewAddress({ ...newAddress, phone: e.target.value })} required />
                </div>
                {addresses.length > 0 && (
                  <button onClick={() => setShowNewAddress(false)} className="btn-outline">← Use Saved Address</button>
                )}
              </div>
            )}
          </div>

          {/* ── Payment Method ── */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>💵 Payment Method</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid var(--primary)', borderRadius: '12px', background: 'rgba(255,107,53,0.05)' }}>
              <input type="radio" checked readOnly />
              <div>
                <strong>Cash on Delivery</strong>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>Pay when your order arrives at your door.</p>
              </div>
            </div>
          </div>

          {/* ── Available Discount Codes ── */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>🎫 Available Discounts</h2>

            {availableDiscounts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {availableDiscounts.map(dc => (
                  <div key={dc.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.875rem 1rem',
                    border: `1px solid ${discountPreview.code === dc.code ? 'var(--primary)' : 'var(--border-color)'}`,
                    borderRadius: '12px',
                    background: discountPreview.code === dc.code ? 'rgba(255,107,53,0.08)' : 'rgba(255,255,255,0.02)',
                    transition: 'all 0.2s',
                  }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--primary)', letterSpacing: '0.05em' }}>{dc.code}</span>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.2rem 0 0' }}>
                        {dc.discount_type === 'percent' ? `${dc.value}% off your entire order` : `$${dc.value} off your order`}
                      </p>
                    </div>
                    {discountPreview.code === dc.code ? (
                      <span style={{ color: '#22c55e', fontWeight: 600, fontSize: '0.85rem' }}>✓ Applied</span>
                    ) : (
                      <button
                        onClick={() => handleApplyDiscount(dc.code)}
                        className="btn-outline"
                        style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                        disabled={applyingDiscount}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>No discount codes available right now.</p>
            )}

            {/* Manual code entry */}
            <div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Have your own code?</p>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Enter code (e.g. BURGER50)"
                  value={discountCode}
                  onChange={e => setDiscountCode(e.target.value.toUpperCase())}
                  style={{ flex: 1 }}
                  onKeyDown={e => e.key === 'Enter' && handleApplyDiscount()}
                />
                <button onClick={() => handleApplyDiscount()} className="btn-outline" disabled={applyingDiscount}>
                  {applyingDiscount ? '...' : 'Apply'}
                </button>
              </div>
              {discountError && <p style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '0.5rem' }}>{discountError}</p>}
              {discountPreview.code && (
                <div style={{ marginTop: '0.75rem', padding: '0.75rem', borderRadius: '10px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>✅ <strong>{discountPreview.code}</strong> — {discountPreview.label}</span>
                  <button onClick={() => { setDiscountPreview({ amount: 0, code: null, label: '' }); setDiscountCode(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Right column: Order Summary ── */}
        <div style={{ position: 'sticky', top: '2rem' }}>
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.25rem' }}>🧾 Order Summary</h2>

            {/* Items list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {cart.items.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>{item.product?.name}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>x{item.quantity}</p>
                  </div>
                  <span style={{ fontWeight: 600 }}>${(parseFloat(item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <span>Delivery Fee</span><span>${deliveryFee.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#22c55e', fontSize: '0.9rem' }}>
                  <span>Discount ({discountPreview.code})</span><span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.3rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                <span>Total</span><span style={{ color: 'var(--primary)' }}>${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading || (!selectedAddress && !newAddress.street)}
              className="btn-primary"
              style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', fontSize: '1.1rem', borderRadius: '14px' }}
            >
              {loading ? '⏳ Processing...' : '🎉 Confirm Order'}
            </button>
            <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
              A confirmation email will be sent to {user?.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
