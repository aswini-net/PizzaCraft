import React, { useEffect, useState } from 'react';
import API from '../services/api';

const ReviewModal = ({ pizza, onClose, onReviewSaved }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviews, setReviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const pizzaKey = (pizza?.pizzaKey || pizza?._id || pizza?.id || pizza?.name || '')
    .toString()
    .trim()
    .toLowerCase();

  useEffect(() => {
    if (!pizzaKey) return;
    let active = true;

    const loadReviews = async () => {
      try {
        const { data } = await API.get(`/reviews/${encodeURIComponent(pizzaKey)}`);
        if (active && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      } catch {
        // Ignore fetch error if no reviews exist yet
      }
    };

    loadReviews();
    return () => {
      active = false;
    };
  }, [pizzaKey]);

  if (!pizza) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const { data } = await API.post('/reviews', {
        pizzaKey,
        pizzaName: pizza.name,
        rating: Number(rating),
        comment,
      });

      setSuccessMsg('Review saved!');
      setComment('');

      if (data.review) {
        setReviews((prev) => {
          const withoutMine = prev.filter((r) => r._id !== data.review._id && r.user !== data.review.user);
          return [data.review, ...withoutMine];
        });
      }

      if (onReviewSaved) {
        onReviewSaved({
          pizzaKey,
          pizzaName: pizza.name,
          summary: data.summary,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2000,
        padding: '1rem',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '10px',
          maxWidth: '480px',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '1.5rem',
          boxShadow: '0 14px 30px rgba(0, 0, 0, 0.16)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h3 style={{ margin: 0, color: '#1d3557' }}>Rate & Review: {pizza.name}</h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#64748b' }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Your Rating:
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              style={{ padding: '0.45rem 0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}
            >
              <option value={5}>★★★★★ (5.0)</option>
              <option value={4}>★★★★☆ (4.0)</option>
              <option value={3}>★★★☆☆ (3.0)</option>
              <option value={2}>★★☆☆☆ (2.0)</option>
              <option value={1}>★☆☆☆☆ (1.0)</option>
            </select>
          </label>

          <div>
            <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: '600', color: '#334155', marginBottom: '0.35rem' }}>
              Review (optional)
            </label>
            <textarea
              rows={3}
              maxLength={400}
              placeholder="How was the crust, cheese, and toppings?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
          </div>

          {error && <p style={{ margin: 0, color: '#b91c1c', fontSize: '0.86rem', fontWeight: '600' }}>{error}</p>}
          {successMsg && <p style={{ margin: 0, color: '#15803d', fontSize: '0.86rem', fontWeight: '600' }}>{successMsg}</p>}

          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: '0.65rem 1rem',
              background: '#e63946',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontWeight: '700',
              cursor: submitting ? 'not-allowed' : 'pointer',
            }}
          >
            {submitting ? 'Saving...' : 'Submit Review'}
          </button>
        </form>

        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
          <h4 style={{ margin: '0 0 0.6rem 0', color: '#1d3557', fontSize: '0.95rem' }}>
            Recent Customer Reviews ({reviews.length})
          </h4>
          {reviews.length === 0 ? (
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem' }}>No reviews yet. Be the first to rate this pizza!</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {reviews.map((rev) => (
                <div key={rev._id} style={{ background: '#f8fafc', padding: '0.65rem 0.8rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <strong>{rev.userName || 'Customer'}</strong>
                    <span style={{ color: '#d97706', fontWeight: 'bold' }}>★ {Number(rev.rating).toFixed(1)}</span>
                  </div>
                  {rev.comment && <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.85rem', color: '#475569' }}>{rev.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;