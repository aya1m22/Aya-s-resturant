import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { LogOut, Package, MapPin } from '../icons';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    api.get('orders/')
      .then(res => {
        setOrders(res.data.results || res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1.5rem', minHeight: '80vh', maxWidth: '1000px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome, {user.first_name || user.username}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{user.email} • {user.phone}</p>
        </div>
        <button onClick={handleLogout} className="btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--error)', borderColor: 'var(--error)' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Package size={24} color="var(--primary)" /> Order History
      </h2>
      
      {loading ? (
        <p>Loading your past orders...</p>
      ) : orders.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>You haven't placed any orders yet.</p>
          <button onClick={() => navigate('/products')} className="btn-primary">Explore Menu</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map(order => (
            <div key={order.id} className="glass-card" style={{ padding: '1.5rem' }}>
              <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem' }}>Order #{order.id}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ 
                    display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '50px', fontSize: '0.875rem', fontWeight: 'bold',
                    backgroundColor: order.status === 'delivered' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 107, 53, 0.2)',
                    color: order.status === 'delivered' ? 'var(--success)' : 'var(--primary)'
                  }}>
                    {order.status.toUpperCase()}
                  </span>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '0.5rem' }}>${order.total_price}</div>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                {order.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                      {item.quantity}x
                    </div>
                    <span style={{ fontSize: '0.9rem' }}>{item.product?.name || 'Deleted Product'}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;
