import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ArrowLeft, Star, ShoppingCart, Clock, Truck, Shield } from '../icons';
import { resolveImageUrl } from '../utils/images';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    setLoading(true);
    api.get(`products/${slug}/`)
      .then((res) => {
        setProduct(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [slug]);

  const handleAddToCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    (async () => {
      try {
        await addToCart(product.id, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      } catch {
        // addToCart already surfaces the failure to the user
      }
    })();
  };

  const getImageUrl = (currentProduct) => {
    if (currentProduct?.image) return resolveImageUrl(currentProduct.image);
    const catName = currentProduct?.category?.name?.toLowerCase() || '';
    if (catName.includes('pizza')) return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1000&q=80';
    if (catName.includes('burger')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000&q=80';
    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&q=80';
  };

  if (loading) return <div className="container flex-center" style={{ minHeight: '60vh' }}><div className="loader"></div></div>;
  if (!product) return <div className="container flex-center" style={{ minHeight: '60vh' }}><h2>Dish not found</h2></div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
        <ArrowLeft size={20} /> Back to Menu
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'start' }}>
        <div style={{
          width: '100%',
          aspectRatio: '1/1',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          border: '1px solid var(--border-color)',
        }}>
          <img
            src={getImageUrl(product)}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ backgroundColor: 'rgba(255, 107, 53, 0.1)', color: 'var(--primary)', padding: '0.25rem 0.75rem', borderRadius: '50px', fontSize: '0.75rem', fontWeight: 600 }}>
              {product.category?.name}
            </span>
            <span style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-muted)', padding: '0.25rem 0.75rem', borderRadius: '50px', fontSize: '0.75rem' }}>
              {product.restaurant?.name}
            </span>
          </div>

          <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>{product.name}</h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#FFD700' }}>
              <Star size={18} fill="currentColor" />
              <Star size={18} fill="currentColor" />
              <Star size={18} fill="currentColor" />
              <Star size={18} fill="currentColor" />
              <Star size={18} fill="currentColor" />
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>(120+ Reviews)</span>
          </div>

          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
            {product.description || 'Indulge in our masterfully crafted signature dish, prepared with the freshest ingredients and culinary passion.'}
          </p>

          <div className="flex-between" style={{
            backgroundColor: 'rgba(255,107,53,0.04)',
            padding: '1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(255,107,53,0.08)',
            marginBottom: '2.5rem',
          }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'block' }}>Price</span>
              <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>${product.price}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', padding: '0.5rem', gap: '0.5rem' }}>
                <button onClick={() => setQuantity((current) => Math.max(1, current - 1))} style={{ padding: '0.6rem 0.8rem', color: 'white', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.06)' }} aria-label="Decrease">-</button>
                <span style={{ width: '48px', textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem', background: 'rgba(255,107,53,0.12)', padding: '0.5rem 0.25rem', borderRadius: '8px' }}>{quantity}</span>
                <button onClick={() => setQuantity((current) => current + 1)} style={{ padding: '0.6rem 0.8rem', color: 'white', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.06)' }} aria-label="Increase">+</button>
              </div>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            className="btn-primary"
            style={{ width: '100%', padding: '1.25rem', fontSize: '1.2rem', gap: '1rem' }}
            disabled={!product.is_available || product.stock === 0}
          >
            <ShoppingCart size={24} /> {added ? 'Added' : (product.is_available && product.stock > 0 ? `Add to Bag - $${(product.price * quantity).toFixed(2)}` : 'Out of Stock')}
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '3rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ color: 'var(--primary)' }}><Clock size={20} /></div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Quick 20-30m delivery</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ color: 'var(--primary)' }}><Truck size={20} /></div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Free delivery on $50+</span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ color: 'var(--primary)' }}><Shield size={20} /></div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Quality & Safety assured</span>
            </div>
          </div>
        </div>
      </div>

      <section style={{ marginTop: '6rem' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '3rem' }}>Customer Reviews</h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '4rem' }}>
          <div className="glass-card" style={{ padding: '2rem', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Write a Review</h3>
            {user ? (
              <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Rating</label>
                  <select style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'white' }}>
                    <option value="5">5 Stars - Excellent</option>
                    <option value="4">4 Stars - Very Good</option>
                    <option value="3">3 Stars - Average</option>
                    <option value="2">2 Stars - Poor</option>
                    <option value="1">1 Star - Terrible</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Your Comment</label>
                  <textarea rows="4" placeholder="Tell others what you think about this dish..." style={{ resize: 'none' }}></textarea>
                </div>
                <button type="button" className="btn-primary" style={{ marginTop: '0.5rem' }}>Submit Review</button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Please sign in to share your experience.</p>
                <Link to="/login" className="btn-outline">Sign In</Link>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {[1, 2].map((review) => (
              <div key={review} className="glass-card" style={{ padding: '2rem' }}>
                <div className="flex-between" style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255,107,53,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>JD</div>
                    <div>
                      <h4 style={{ fontSize: '1rem' }}>John Doe</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified Purchase - 2 days ago</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', color: '#FFD700', gap: '2px' }}>
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                    <Star size={14} fill="currentColor" />
                  </div>
                </div>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  Absolutely phenomenal! The balance of flavors is perfect. I&apos;ve ordered this multiple times and it&apos;s consistently amazing. Highly recommended for anyone looking for a premium meal.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: `
        .loader {
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          border-top: 3px solid var(--primary);
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      ` }} />
    </div>
  );
};

export default ProductDetail;
