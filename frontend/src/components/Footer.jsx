import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
          <div>
            <Link to="/" className="brand" style={{ display: 'block', marginBottom: '1rem' }}>
              Aya's <span style={{ color: 'var(--primary)' }}>Restaurant</span>
            </Link>
            <p className="muted" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
              Signature dishes, warm service, and quick delivery from Aya's Restaurant to your doorstep.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <a href="mailto:hello@ayasrestaurant.com" className="muted" aria-label="Email Aya's Restaurant">Email</a>
              <a href="tel:+15550002921" className="muted" aria-label="Call Aya's Restaurant">Call</a>
              <Link to="/contact" className="muted" aria-label="Open contact page">Contact</Link>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <li><Link to="/products" className="muted">View Menu</Link></li>
              <li><Link to="/restaurants" className="muted">All Restaurants</Link></li>
              <li><Link to="/about" className="muted">Our Story</Link></li>
              <li><Link to="/contact" className="muted">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>Support</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <li><Link to="/support#faq" className="muted">FAQ</Link></li>
              <li><Link to="/support#privacy" className="muted">Privacy Policy</Link></li>
              <li><Link to="/support#terms" className="muted">Terms of Service</Link></li>
              <li><Link to="/support#refunds" className="muted">Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>Get in Touch</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ color: 'var(--primary)' }}>Address</span>
                <span className="muted">123 Gourmet Ave, Foodie City, FC 12345</span>
              </li>
              <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ color: 'var(--primary)' }}>Phone</span>
                <span className="muted">+1 (555) 000-2921</span>
              </li>
              <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ color: 'var(--primary)' }}>Email</span>
                <span className="muted">hello@ayasrestaurant.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Copyright {new Date().getFullYear()} Aya's Restaurant. Crafted for food lovers.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
