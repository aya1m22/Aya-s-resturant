import { useState, useEffect } from 'react';

const QuantityModal = ({ visible, product, defaultQuantity = 1, onClose, onConfirm }) => {
  const [quantity, setQuantity] = useState(defaultQuantity);

  useEffect(() => {
    if (visible) setQuantity(defaultQuantity);
  }, [visible, defaultQuantity]);

  if (!visible || !product) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <h3 style={{ marginBottom: '0.5rem' }}>{product.name}</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>{product.description}</p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', background: 'rgba(255,107,53,0.06)', padding: '0.5rem 0.75rem', borderRadius: '12px' }}>
          <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="btn-outline" aria-label="Decrease quantity">-</button>
          <span style={{ minWidth: '56px', textAlign: 'center', fontWeight: 700, background: 'rgba(255,107,53,0.12)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>{quantity}</span>
          <button onClick={() => setQuantity(q => q + 1)} className="btn-outline" aria-label="Increase quantity">+</button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="btn-outline">Cancel</button>
          <button onClick={() => onConfirm(quantity)} className="btn-primary">Add {quantity}</button>
        </div>

      <style>{`
        .modal-overlay{position:fixed;inset:0;background:rgba(4,4,8,0.68);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:1rem;z-index:60}
        .modal-card{background:linear-gradient(180deg, rgba(25,25,30,0.96), rgba(16,16,22,0.96));padding:1.25rem;border-radius:18px;min-width:320px;max-width:520px;border:1px solid rgba(255,255,255,0.08);box-shadow:0 28px 80px rgba(0,0,0,0.45)}
        .btn-outline{background:transparent;border:1px solid var(--border-color);padding:0.5rem 0.75rem;border-radius:8px;color:var(--text-muted)}
        .btn-primary{background:var(--primary);color:white;border-radius:8px;padding:0.55rem 0.9rem;border:none}
      `}</style>
      </div>
    </div>
  );
};

export default QuantityModal;
