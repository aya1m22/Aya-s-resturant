const sections = [
  {
    id: 'faq',
    title: 'FAQ',
    body: [
      'Orders move through preparation quickly, so changes are best requested right after checkout through the contact page or support phone number.',
      'Delivery times vary by branch and traffic, but most orders are prepared and dispatched within the window shown on the restaurant listing.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    body: [
      'We store the information needed to create accounts, process orders, deliver meals, and respond to support requests.',
      'Your contact details and order history are used only to operate the service and improve reliability. We do not sell customer data.',
    ],
  },
  {
    id: 'terms',
    title: 'Terms of Service',
    body: [
      'By placing an order, customers agree to provide accurate delivery details, maintain valid payment information, and use the service lawfully.',
      'Availability, pricing, and delivery windows may change in real time based on stock, kitchen demand, and branch coverage.',
    ],
  },
  {
    id: 'refunds',
    title: 'Refund Policy',
    body: [
      'If an order arrives incomplete, damaged, or clearly incorrect, contact us as soon as possible so the team can review and resolve it fairly.',
      'Refunds or credits are handled case by case, with priority given to quality issues and fulfillment mistakes confirmed by the branch.',
    ],
  },
];

const Support = () => {
  return (
    <div className="container animate-fade-in" style={{ padding: '3rem 1.5rem 5rem', minHeight: '80vh' }}>
      <section className="glass-card" style={{ padding: '3rem', marginBottom: '2rem' }}>
        <p className="caps" style={{ marginBottom: '0.75rem' }}>Support Center</p>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Helpful policies, answers, and order guidance.</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '760px', lineHeight: 1.7 }}>
          Everything below is written to keep the experience clear and predictable. If you need help with a live order, the contact page is still the fastest way to reach us.
        </p>
      </section>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {sections.map((section) => (
          <section
            id={section.id}
            key={section.id}
            className="glass-card"
            style={{ padding: '2rem', scrollMarginTop: '110px' }}
          >
            <h2 style={{ marginBottom: '1rem', fontSize: '1.75rem' }}>{section.title}</h2>
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {section.body.map((paragraph) => (
                <p key={paragraph} style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Support;
