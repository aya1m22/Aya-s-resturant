import { Link } from 'react-router-dom';

const stats = [
  { value: '2019', label: 'Started serving signature dishes' },
  { value: '8', label: 'Specialty branches across the menu' },
  { value: '15m', label: 'Average prep and dispatch speed' },
];

const values = [
  {
    title: 'Cooked With Intention',
    body: 'Every menu category is treated like its own specialty kitchen so burgers, sushi, pasta, and desserts each get the attention they deserve.',
  },
  {
    title: 'Fast Without Feeling Rushed',
    body: 'We design the service flow for speed, but never at the cost of presentation, consistency, or careful preparation.',
  },
  {
    title: 'Built Around Hospitality',
    body: 'Aya&apos;s Restaurant is meant to feel warm and dependable whether someone is ordering a quick lunch or planning a family dinner.',
  },
];

const About = () => {
  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 1.5rem 5rem', minHeight: '80vh' }}>
      <section className="glass-card" style={{ padding: '3rem', marginBottom: '3rem', background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.14), rgba(18, 18, 24, 0.94))' }}>
        <p className="caps" style={{ marginBottom: '0.75rem' }}>Our Story</p>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', maxWidth: '10ch', lineHeight: 1.05 }}>
          A modern restaurant built around comfort and craft.
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '720px', fontSize: '1.05rem', lineHeight: 1.7 }}>
          Aya&apos;s Restaurant started with a simple idea: favorite foods should feel elevated, reliable, and easy to enjoy at home. We bring that idea to life through focused branches, refined menus, and service that moves quickly without losing the human touch.
        </p>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '3rem' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.35rem' }}>{stat.value}</div>
            <div style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
          </div>
        ))}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '2rem' }}>What makes us different</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {values.map((value) => (
              <div key={value.title} style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <h3 style={{ marginBottom: '0.4rem', fontSize: '1.1rem' }}>{value.title}</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.65 }}>{value.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '2rem' }}>Visit the menu</h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
            Explore the dishes that made Aya&apos;s Restaurant a go-to spot for fast, polished comfort food across every craving.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/products" className="btn-primary" style={{ justifyContent: 'center' }}>Browse the Menu</Link>
            <Link to="/restaurants" className="btn-outline" style={{ textAlign: 'center' }}>See All Branches</Link>
            <Link to="/contact" className="btn-outline" style={{ textAlign: 'center' }}>Talk to Us</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
