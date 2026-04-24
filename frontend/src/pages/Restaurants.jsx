import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Star, Clock, MapPin, ArrowRight } from '../icons';
import { resolveImageUrl } from '../utils/images';

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('restaurants/')
      .then(res => {
        setRestaurants(res.data.results || res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="container animate-fade-in" style={{ padding: '4rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>Local Kitchens</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto' }}>
          Discover the finest culinary artisans in your neighborhood.
        </p>
      </div>

      {loading ? (
        <div className="flex-center" style={{ minHeight: '300px' }}>
          <div className="loader"></div>
        </div>
      ) : (
        (() => {
          const groups = restaurants.reduce((acc, r) => {
            const base = (r.name || '').split(' - ')[0].trim();
            if (!acc[base]) acc[base] = [];
            acc[base].push(r);
            return acc;
          }, {});

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              {Object.keys(groups).map(groupName => {
                const items = groups[groupName];
                if (!items || items.length === 0) return null;

                if (items.length === 1) {
                  const rest = items[0];
                  return (
                    <div key={rest.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                      <div style={{
                        height: '220px',
                        backgroundImage: `url(${resolveImageUrl(rest.image) || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }} />
                      <div style={{ padding: '2rem', flex: 1 }}>
                        <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                          <h3 style={{ fontSize: '1.5rem' }}>{rest.name}</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#FFD700' }}>
                            <Star size={16} fill="currentColor" />
                            <span style={{ color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 'bold' }}>{rest.rating}</span>
                          </div>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                          {rest.description || "A premier dining establishment committed to excellence in every dish."}
                        </p>

                        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                            <Clock size={16} /> {rest.delivery_time}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                            <MapPin size={16} /> Free Delivery
                          </div>
                        </div>

                        <Link to={`/products?restaurant=${rest.slug}`} className="btn-primary" style={{ width: '100%', justifyContent: 'space-between' }}>
                          <span>Explore Menu</span>
                          <ArrowRight size={20} />
                        </Link>
                      </div>
                    </div>
                  );
                }

                // Group with parent + branches
                const parent = items.find(i => i.name === groupName) || items[0];
                const branches = items.filter(i => i !== parent);

                return (
                  <div key={groupName}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'stretch' }}>
                      <div className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                        <div style={{
                          height: '320px',
                          backgroundImage: `url(${resolveImageUrl(parent.image) || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80'})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        }} />
                        <div style={{ padding: '2rem' }}>
                          <h2 style={{ marginBottom: '0.5rem' }}>{parent.name}</h2>
                          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{parent.description || `Explore ${parent.name} branches and menus.`}</p>
                          <Link to={`/products?restaurant=${parent.slug}`} className="btn-outline">View Full Menu</Link>
                        </div>
                      </div>

                      <div>
                        <h3 style={{ marginBottom: '1rem' }}>Branches</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                          {branches.map(b => (
                            <div key={b.id} className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                              <div>
                                <h4 style={{ marginBottom: '0.5rem' }}>{b.name}</h4>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{b.description}</p>
                              </div>
                              <Link to={`/products?restaurant=${b.slug}`} className="btn-primary" style={{ marginTop: '1rem' }}>Open Branch</Link>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()
      )}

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
      `}} />
    </div>
  );
};

export default Restaurants;
