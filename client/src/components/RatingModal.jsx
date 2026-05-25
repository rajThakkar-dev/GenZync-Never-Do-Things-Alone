import { Star, X } from 'lucide-react';
import { useState } from 'react';

const RatingModal = ({ isOpen, onClose, onSubmit, targetName }) => {
  const [stars, setStars] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (stars === 0) return;
    setSubmitting(true);
    try {
      await onSubmit({ stars, review });
      setStars(0);
      setReview('');
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const labels = { 1: '😕 POOR', 2: '😐 FAIR', 3: '🙂 GOOD', 4: '😊 GREAT', 5: '🤩 AMAZING!' };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={onClose}>
      <div style={{ position: 'absolute', inset: 0, background: 'var(--modal-overlay)' }} />
      <div className="brutal-card animate-fade-in-up" style={{ position: 'relative', width: '100%', maxWidth: 440, padding: 28 }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--on-surface)' }}>
          <X size={20} />
        </button>

        <h3 className="font-display" style={{ fontSize: 24, marginBottom: 4, color: 'var(--on-surface)' }}>RATE {targetName?.toUpperCase()}</h3>
        <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)', marginBottom: 24 }}>How was your experience?</p>

        {/* Stitching line */}
        <div style={{ height: 3, background: 'var(--cyber-lime)', border: '1px solid var(--stroke)', marginBottom: 24 }} />

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
            {[1,2,3,4,5].map(s => (
              <button key={s} type="button"
                onClick={() => setStars(s)}
                onMouseEnter={() => setHoveredStar(s)}
                onMouseLeave={() => setHoveredStar(0)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', transition: 'transform 0.1s', transform: s <= (hoveredStar || stars) ? 'scale(1.2)' : 'scale(1)' }}>
                <Star size={38} style={{ fill: s <= (hoveredStar || stars) ? '#f59e0b' : 'transparent', color: s <= (hoveredStar || stars) ? '#f59e0b' : 'var(--stroke-light)', transition: 'all 0.1s' }} />
              </button>
            ))}
          </div>

          {stars > 0 && (
            <p className="font-label-caps" style={{ textAlign: 'center', marginBottom: 16, color: 'var(--hot-pink-dark)' }}>{labels[stars]}</p>
          )}

          <textarea value={review} onChange={e => setReview(e.target.value)}
            placeholder="Write a short review (optional)"
            className="input-field" rows={3} maxLength={500}
            style={{ resize: 'none', marginBottom: 16 }} />

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1 }}>Cancel</button>
            <button type="submit" disabled={stars === 0 || submitting} className="btn-primary" style={{ flex: 1 }}>
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RatingModal;
