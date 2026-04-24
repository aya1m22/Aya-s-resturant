import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Trash2, Plus, Minus, ArrowRight } from '../icons';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container flex-center" style={{ minHeight: '70vh', flexDirection: 'column' }}>
        <h2>Please sign in to view your cart</h2>
        <Link to="/login" className="btn-primary" style={{ marginTop: '1rem' }}>Sign In</Link>
      </div>
    );
  }

  const getImageUrl = (product) => {
    if (product.image) return product.image;
    if (product.category?.name.toLowerCase().includes('pizza')) return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&q=80';
    if (product.category?.name.toLowerCase().includes('burger')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&q=80';
    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&q=80';
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem' }}>Your Bag</h1>
      
      {cart.items.length === 0 ? (
        <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🛍️</div>
          <h2 style={{ marginBottom: '1rem' }}>Your bag is empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Looks like you haven't added any delicious items yet.</p>
          <Link to="/products" className="btn-primary">Browse Menu</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {cart.items.map(item => (
              <div key={item.id} className="glass-card flex-between" style={{ padding: '1rem', borderRadius: '12px' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                  <img 
                    src={getImageUrl(item.product)} 
                    alt={item.product.name}
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.2rem' }}>{item.product.name}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>${item.product.price} each</p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '50px', padding: '0.2rem' }}>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      style={{ padding: '0.5rem', color: 'white' }}
                      disabled={item.quantity <= 1}
                    >
                      <Minus size={16} />
                    </button>
                    <span style={{ width: '30px', textAlign: 'center', fontWeight: 'bold' }}>{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      style={{ padding: '0.5rem', color: 'white' }}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', width: '80px', textAlign: 'right' }}>
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>
                  
                  <button 
                    onClick={() => removeFromCart(item.id)}
                    style={{ color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => e.currentTarget.style.color = 'var(--error)'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card" style={{ padding: '2rem', position: 'sticky', top: '100px' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Order Summary</h3>
            
            <div className="flex-between" style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span>${cart.total_price.toFixed(2)}</span>
            </div>
            <div className="flex-between" style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>Delivery Fee</span>
              <span>$10.00</span>
            </div>
            
            <div style={{ borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }}></div>
            
            <div className="flex-between" style={{ marginBottom: '2rem', fontSize: '1.25rem', fontWeight: 'bold' }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary)' }}>${(parseFloat(cart.total_price) + 10).toFixed(2)}</span>
            </div>
            
            <button 
              onClick={() => navigate('/checkout')}
              className="btn-primary" 
              style={{ width: '100%', justifyContent: 'space-between' }}
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={20} />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default Cart;
