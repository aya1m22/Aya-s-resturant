import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Utensils, Zap, ShieldCheck, Heart, MapPin } from '../icons';
import { resolveImageUrl } from '../utils/images';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('products/featured/')
      .then(res => {
        setFeatured(res.data.results || res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        minHeight: '90vh',
        display: 'flex',
        alignItems: 'center',
        background: 'radial-gradient(circle at 70% 30%, rgba(255, 107, 53, 0.15) 0%, transparent 50%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Abstract Background Element */}
        <div style={{
          position: 'absolute',
          top: '10%',
          right: '-10%',
          width: '600px',
          height: '600px',
          background: 'linear-gradient(135deg, var(--primary) 0%, transparent 70%)',
          filter: 'blur(150px)',
          opacity: 0.2,
          zIndex: -1,
          borderRadius: '50%'
        }}></div>

        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
            <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
              <div style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.5rem', 
                padding: '0.5rem 1rem', 
                background: 'rgba(255, 107, 53, 0.1)', 
                color: 'var(--primary)', 
                borderRadius: '50px',
                fontSize: '0.875rem',
                fontWeight: 600,
                marginBottom: '1.5rem',
                border: '1px solid rgba(255, 107, 53, 0.2)'
              }}>
                <Zap size={16} /> Fast Delivery Guaranteed
              </div>
              <h1 style={{ fontSize: '4.5rem', lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
                Taste the Extraordinary <span style={{ 
                  background: 'linear-gradient(to right, var(--primary), #FF8C42)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>Every Day.</span>
              </h1>
              <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '530px', lineHeight: 1.6 }}>
                Aya's Restaurant brings signature dishes, polished presentation, and fast delivery together in one place.
              </p>
              <div style={{ display: 'flex', gap: '1.25rem' }}>
                <Link to="/products" className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                  Explore the Menu
                </Link>
                <Link to="/restaurants" className="btn-outline" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
                  View All Restaurants
                </Link>
              </div>
              
              <div style={{ display: 'flex', gap: '2rem', marginTop: '3.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '2.5rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>500+</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Partner Chefs</p>
                </div>
                <div>
                  <h4 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>1M+</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Happy Foodies</p>
                </div>
                <div>
                  <h4 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>15min</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Avg. Delivery</p>
                </div>
              </div>
            </div>
            
            <div className="animate-fade-in" style={{ animationDelay: '0.3s', position: 'relative' }}>
              <div style={{
                width: '100%',
                aspectRatio: '1/1',
                borderRadius: '32px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <img 
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&q=80" 
                  alt="Delicious food spread" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              {/* Floating Review Card */}
              <div className="glass-card" style={{ 
                position: 'absolute', 
                bottom: '-20px', 
                left: '-20px', 
                padding: '1.25rem',
                maxWidth: '220px',
                display: 'flex',
                gap: '1rem',
                alignItems: 'center'
              }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                  <Heart size={20} fill="currentColor" />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>4.9/5 Rating</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>By 10k+ Customers</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section style={{ padding: '6rem 0', backgroundColor: 'rgba(25, 25, 30, 0.3)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>How It Works</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>Getting your favorite food is as simple as it should be. Follow these easy steps.</p>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2.5rem' }}>
            <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255, 107, 53, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)' }}>
                <MapPin size={32} />
              </div>
              <h3 style={{ marginBottom: '1rem' }}>Set Your Location</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Tell us where you are so we can find the best local restaurants near you.</p>
            </div>
            
            <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255, 107, 53, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)' }}>
                <Utensils size={32} />
              </div>
              <h3 style={{ marginBottom: '1rem' }}>Choose Your Feast</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Browse through hundreds of curated menus to find exactly what you crave.</p>
            </div>
            
            <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255, 107, 53, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: 'var(--primary)' }}>
                <ShieldCheck size={32} />
              </div>
              <h3 style={{ marginBottom: '1rem' }}>Fast & Safe Delivery</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Sit back and relax while our experts prepare and deliver your meal safely.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container" style={{ padding: '8rem 1.5rem' }}>
        <div className="flex-between" style={{ marginBottom: '3rem' }}>
          <div>
            <h2 style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>Fan Favorites</h2>
            <p style={{ color: 'var(--text-muted)' }}>The most ordered and loved dishes this week.</p>
          </div>
          <Link to="/products" className="btn-outline">Browse All Menu Items</Link>
        </div>

        {loading ? (
          <div className="flex-center" style={{ minHeight: '300px' }}>
            <div className="loader"></div>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
            gap: '2.5rem' 
          }}>
            {featured.slice(0, 3).map(product => (
              <div key={product.id} className="glass-card animate-fade-in" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{
                  height: '240px', 
                  backgroundImage: `url(${resolveImageUrl(product.image) || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80'})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  transition: 'transform 0.5s ease'
                }} className="hover-zoom" />
                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                    {product.restaurant?.name || 'Local Favorite'}
                  </div>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>{product.name}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem', flex: 1, lineHeight: 1.5 }}>
                    {product.description}
                  </p>
                  <div className="flex-between">
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                      ${product.price}
                    </span>
                    <Link to={`/products`} className="btn-primary" style={{ padding: '0.6rem 1.2rem' }}>
                      Add to Cart
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* App Promo CTA */}
      <section className="container" style={{ paddingBottom: '8rem' }}>
        <div className="glass-card" style={{ 
          padding: '4rem', 
          background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.15) 0%, rgba(20, 20, 25, 0.8) 100%)',
          borderRadius: '32px',
          display: 'grid',
          gridTemplateColumns: '1.2fr 0.8fr',
          gap: '4rem',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', lineHeight: 1.2 }}>Ready to experience <span style={{ color: 'var(--primary)' }}>Aya&apos;s Restaurant?</span></h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '500px' }}>
              Order your next favorite meal from Aya&apos;s Restaurant with quality you can taste and delivery you can trust.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <Link to="/register" className="btn-primary" style={{ padding: '1rem 2.5rem' }}>Get Started Now</Link>
              <Link to="/contact" className="btn-outline" style={{ padding: '1rem 2.5rem' }}>Contact Sales</Link>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <Utensils size={180} color="var(--primary)" style={{ opacity: 0.15 }} />
          </div>
        </div>
      </section>

      <style dangerouslySetInnerHTML={{ __html: `
        .hover-zoom:hover {
          transform: scale(1.05);
        }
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
      `}} />
    </div>
  );
};

export default Home;
