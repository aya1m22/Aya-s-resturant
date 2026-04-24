import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { CartContext } from '../context/CartContext';

const Pallets = () => {
  const [pallets, setPallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    setLoading(true);
    api.get('pallets/').then(res => {
      setPallets(res.data.results || res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="container" style={{ padding: '2rem 1.5rem' }}>Loading pallets...</div>;

  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Pallets & Bundles</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Curated bundles for sharing.</p>

      {pallets.length === 0 ? (
        <div style={{ color: 'var(--text-muted)' }}>No pallets available right now.</div>
      ) : (
        <div className="product-grid">
          {pallets.map(pallet => (
            <div key={pallet.id} className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '1rem 1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0 }}>{pallet.name}</h3>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>${pallet.price}</div>
                </div>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>{pallet.description}</p>
                <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {pallet.products?.slice(0,4).map(prod => (
                    <span key={prod.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '.25rem .5rem', borderRadius: 8, fontSize: '.85rem' }}>{prod.name}</span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <button className="btn-outline" onClick={() => window.location.href = `/products?restaurant=${pallet.restaurant?.slug}`}>View Restaurant</button>
                <button className="btn-primary" onClick={async () => {
                  // add first product as convenience (backend doesn't support ordering pallets directly)
                  if (pallet.products?.length > 0) {
                    await addToCart(pallet.products[0].id, 1);
                    alert('Added a pallet item to cart. Please adjust quantities in the cart.');
                  }
                }}>Add to Cart</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Pallets;
