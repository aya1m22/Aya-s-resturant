import { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import { CartContext } from '../context/CartContext';
import QuantityModal from '../components/QuantityModal';
import { resolveImageUrl } from '../utils/images';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [modalProduct, setModalProduct] = useState(null);
  const { addToCart } = useContext(CartContext);
  const location = useLocation();

  useEffect(() => {
    // Fetch categories
    api.get('categories/').then(res => {
      const data = res.data?.results || res.data;
      setCategories(Array.isArray(data) ? data : []);
    }).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    // Fetch products
    setLoading(true);
    let url = 'products/';
    const params = new URLSearchParams();
    if (activeCategory) params.append('category', activeCategory);
    if (selectedRestaurant) params.append('restaurant', selectedRestaurant);
    if (search) params.append('search', search);

    api.get(`${url}?${params.toString()}`).then(res => {
      const data = res.data?.results || res.data;
      setProducts(Array.isArray(data) ? data : []); // Handle pagination structure safely
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setProducts([]); // Ensure it's an array on error
      setLoading(false);
    });
  }, [activeCategory, search, selectedRestaurant]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const r = params.get('restaurant') || '';
    setSelectedRestaurant(r);
  }, [location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled by useEffect dependency
  };

  const getImageUrl = (product) => {
    if (product?.image) return resolveImageUrl(product.image);
    // Fallback images based on category or default
    const catName = product?.category?.name?.toLowerCase() || '';
    if (catName.includes('pizza')) return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&q=80';
    if (catName.includes('burger')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80';
    if (catName.includes('sushi')) return 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80';
    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80';
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', minHeight: '80vh' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Our Menu</h1>
        <p style={{ color: 'var(--text-muted)' }}>Explore the best dishes curated for you.</p>
        
        <form onSubmit={handleSearch} style={{ width: '100%', maxWidth: '600px', marginTop: '2rem', display: 'flex', gap: '0.5rem' }}>
          <input 
            type="text" 
            placeholder="Search for dishes..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, borderRadius: '50px', padding: '1rem 1.5rem' }}
          />
        </form>
      </div>

      <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveCategory('')}
          className={`btn-outline ${!activeCategory ? 'active' : ''}`}
          style={{ borderRadius: '50px', whiteSpace: 'nowrap', backgroundColor: !activeCategory ? 'var(--primary)' : '', color: !activeCategory ? 'white' : '', borderColor: !activeCategory ? 'var(--primary)' : '' }}
        >
          All
        </button>
        {categories.map(cat => (
          <button 
            key={cat.id}
            onClick={() => setActiveCategory(cat.slug)}
            className={`btn-outline ${activeCategory === cat.slug ? 'active' : ''}`}
            style={{ borderRadius: '50px', whiteSpace: 'nowrap', backgroundColor: activeCategory === cat.slug ? 'var(--primary)' : '', color: activeCategory === cat.slug ? 'white' : '', borderColor: activeCategory === cat.slug ? 'var(--primary)' : '' }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-center" style={{ height: '300px' }}>Loading menu...</div>
      ) : products.length === 0 ? (
        <div className="flex-center" style={{ height: '300px', flexDirection: 'column', color: 'var(--text-muted)' }}>
          <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍽️</span>
          <p>No dishes found matching your criteria.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
          {products.map(product => (
            <div key={product.id} className="glass-card animate-fade-in" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Link to={`/product/${product.slug}`} style={{ display: 'block' }}>
                <div 
                  style={{ 
                    height: '220px', 
                    backgroundImage: `url(${getImageUrl(product)})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transition: 'transform 0.4s ease'
                  }} 
                  className="hover-zoom"
                />
              </Link>
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--primary)', fontWeight: 600 }}>
                    {product.restaurant?.name}
                  </span>
                </div>
                <Link to={`/product/${product.slug}`}>
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>{product.name}</h3>
                </Link>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>
                  {product.description}
                </p>
                <div className="flex-between">
                  <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                    ${product.price}
                  </span>
                  <button 
                    onClick={() => setModalProduct(product)}
                    className="btn-primary" 
                    style={{ padding: '0.6rem 1.2rem' }}
                    disabled={!product.is_available || product.stock <= 0}
                  >
                    {product.is_available && product.stock > 0 ? '+ Add' : 'Sold Out'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <QuantityModal
        visible={!!modalProduct}
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onConfirm={async (qty) => {
          if (modalProduct) {
            await addToCart(modalProduct.id, qty);
          }
          setModalProduct(null);
        }}
      />
    </div>
  );
};

export default Products;
