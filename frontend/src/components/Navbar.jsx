import { useState, useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, User } from '../icons';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    if (totalItems > 0) {
      setAnimate(true);
      const t = setTimeout(() => setAnimate(false), 420);
      return () => clearTimeout(t);
    }
  }, [totalItems]);

  return (
    <nav className="site-nav" role="navigation" aria-label="Main navigation">
      <div className="container flex-between">
        <Link to="/" className="brand">
          Aya's <span>Restaurant</span>
        </Link>

        <div className="nav-links" role="menubar" aria-label="Primary">
          <Link to="/products" className="nav-link" role="menuitem">Menu</Link>
          <Link to="/restaurants" className="nav-link" role="menuitem">Restaurants</Link>
          <Link to="/pallets" className="nav-link" role="menuitem">Pallets</Link>

          {(!user || !user.is_admin) && (
            <Link to="/cart" className="nav-link" role="menuitem" aria-label={`Cart with ${totalItems} items`} style={{ position: 'relative' }}>
              <ShoppingBag />
              {totalItems > 0 && (
                <span style={{
                  position: 'absolute', top: -6, right: -8,
                  background: 'var(--primary)', color: 'white',
                  borderRadius: '50%', width: '18px', height: '18px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.72rem', fontWeight: 700,
                  transform: animate ? 'scale(1.3)' : 'scale(1)',
                  transition: 'transform 240ms ease'
                }} aria-hidden>
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <>
              <span style={{ marginRight: '0.75rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Welcome, {user.first_name || user.username}
              </span>
              {user.is_admin && (
                <a href="http://localhost:8000/admin" className="nav-link" role="menuitem" style={{ marginRight: '0.5rem' }}>Admin</a>
              )}
              <Link to="/profile" className="nav-link" role="menuitem" aria-label="Profile"><User /></Link>
            </>
          ) : (
            <Link to="/login" className="btn-primary login-btn" role="menuitem">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
