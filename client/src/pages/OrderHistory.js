import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import ReviewModal from '../components/ReviewModal';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const { data } = await API.get('/orders/my-orders');
        setOrders(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load order history.');
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, []);

  const handleReorder = (order) => {
    navigate('/order-summary', {
      state: {
        orderType: 'preset',
        items: order.items,
        totalAmount: order.totalAmount,
      },
    });
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading your order history...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' }}>
      <h2>My Order History</h2>
      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', margin: '3rem 0' }}>
          <p style={{ color: '#666' }}>You haven't placed any orders yet!</p>
          <button
            onClick={() => navigate('/dashboard')}
            style={{ padding: '0.6rem 1.2rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Explore Menu
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
          {orders.map((order) => {
            const presetItems = Array.isArray(order.items)
              ? order.items.filter((item) => item?.name && item?.type !== 'custom')
              : [];

            return (
              <div
                key={order._id}
                style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}
              >
                <div>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                    Ordered on: {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p style={{ margin: '0.25rem 0', fontWeight: 'bold' }}>
                    Total: ₹{order.totalAmount} · <span style={{ color: order.paymentStatus === 'Paid' ? 'seagreen' : 'crimson' }}>{order.paymentStatus}</span>
                  </p>
                  <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                    Status: <strong style={{ color: '#0284c7' }}>{order.orderStatus}</strong>
                  </p>

                  {presetItems.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.65rem' }}>
                      {presetItems.map((item, idx) => (
                        <button
                          key={`${order._id}-${item.id || item._id || item.name}-${idx}`}
                          type="button"
                          onClick={() =>
                            setReviewTarget({
                              pizzaKey: item.id || item._id || item.name,
                              name: item.name,
                            })
                          }
                          style={{
                            padding: '0.3rem 0.65rem',
                            background: '#fff7ed',
                            border: '1px solid #fdba74',
                            color: '#9a3412',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '600',
                          }}
                        >
                          ★ Rate {item.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => navigate(`/order-status/${order._id}`)}
                    style={{ padding: '0.5rem 1rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Track Status
                  </button>
                  <button
                    onClick={() => handleReorder(order)}
                    style={{ padding: '0.5rem 1rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Reorder
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {reviewTarget && (
        <ReviewModal
          pizza={reviewTarget}
          onClose={() => setReviewTarget(null)}
        />
      )}
    </div>
  );
};

export default OrderHistory;