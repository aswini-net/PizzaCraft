import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { CartContext } from '../context/CartContext';
import ReviewModal from '../components/ReviewModal';

const STATUS_BADGE_STYLES = {
  'Order Received': {
    bg: '#e0f2fe',
    color: '#0369a1',
    border: '#bae6fd',
  },
  'In Kitchen': {
    bg: '#fef3c7',
    color: '#b45309',
    border: '#fde68a',
  },
  'Sent to Delivery': {
    bg: '#ede9fe',
    color: '#6d28d9',
    border: '#ddd6fe',
  },
  Delivered: {
    bg: '#dcfce7',
    color: '#15803d',
    border: '#bbf7d0',
  },
};

const getStatusBadgeStyle = (status) =>
  STATUS_BADGE_STYLES[status] || {
    bg: '#f1f5f9',
    color: '#334155',
    border: '#cbd5e1',
  };

const formatOrderItem = (item) => {
  if (!item) return 'Pizza Item';
  if (item.name) {
    return `${item.name}${item.quantity ? ` × ${item.quantity}` : ''}`;
  }
  const parts = [item.base?.name, item.sauce?.name, item.cheese?.name].filter(Boolean);
  const veggieNames = Array.isArray(item.veggies)
    ? item.veggies.map((v) => (typeof v === 'string' ? v : v.name)).filter(Boolean)
    : [];
  const details = [...parts, ...veggieNames].join(', ');
  return `Custom Pizza${details ? ` (${details})` : ''}${item.quantity ? ` × ${item.quantity}` : ''}`;
};

const extractReviewableItems = (order) => {
  if (!Array.isArray(order.items)) return [];
  return order.items.map((item, idx) => ({
    _id: item.pizzaId || item.id || `${order._id}-item-${idx}`,
    name: item.name || `Custom Pizza #${idx + 1}`,
    image: item.image,
    price: item.price,
  }));
};

const OrderHistory = () => {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [reviewTargetPizza, setReviewTargetPizza] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/orders/my-orders');
      const list = Array.isArray(data) ? data : data.orders || [];
      setOrders(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load order history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const activeCount = useMemo(
    () => orders.filter((o) => (o.orderStatus || 'Order Received') !== 'Delivered').length,
    [orders]
  );

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'Active') {
      return orders.filter((o) => (o.orderStatus || 'Order Received') !== 'Delivered');
    }
    if (statusFilter === 'Delivered') {
      return orders.filter((o) => (o.orderStatus || 'Order Received') === 'Delivered');
    }
    return orders;
  }, [orders, statusFilter]);

  const handleTrackOrder = (orderId) => {
    navigate(`/order-status/${orderId}`);
  };

  const handleReorder = (order) => {
    if (!Array.isArray(order.items) || order.items.length === 0) return;

    order.items.forEach((item, index) => {
      const isCustom = item.type === 'custom' || Boolean(item.base || item.sauce || item.cheese);
      const qty = Math.max(1, Number(item.quantity || 1));
      const itemName = item.name || `Custom Pizza (${item.base?.name || 'Custom'})`;

      addToCart(
        {
          id: isCustom
            ? `reorder-${order._id}-${index}-${Date.now()}`
            : item.pizzaId || item.id || itemName,
          name: itemName,
          description: item.description,
          image: item.image,
          price: Number(item.price || 0),
          type: isCustom ? 'custom' : 'preset',
          base: item.base,
          sauce: item.sauce,
          cheese: item.cheese,
          veggies: item.veggies || [],
          quantity: qty,
        },
        index === order.items.length - 1
      );
    });
  };

  return (
    <div style={{ maxWidth: '980px', margin: '1.75rem auto', padding: '0 1rem' }}>
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          padding: '1.15rem 1.25rem',
          borderRadius: '12px',
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          marginBottom: '1rem',
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#1d3557', fontSize: '1.45rem' }}>Order History</h2>
          <p style={{ margin: '0.3rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>
            {activeCount > 0
              ? `${activeCount} active order${activeCount > 1 ? 's' : ''} currently in progress`
              : 'All past orders delivered'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '0.52rem 0.95rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#1d3557',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.88rem',
            }}
          >
            Back to Menu
          </button>
          <button
            type="button"
            onClick={fetchOrders}
            style={{
              padding: '0.52rem 0.95rem',
              borderRadius: '8px',
              border: 'none',
              background: '#1d3557',
              color: '#ffffff',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.88rem',
            }}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Filter Strip */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
          padding: '0.7rem 0.85rem',
          borderRadius: '10px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          marginBottom: '1.25rem',
        }}
      >
        {[
          { key: 'All', label: `All (${orders.length})` },
          { key: 'Active', label: `Active (${activeCount})` },
          { key: 'Delivered', label: `Delivered (${orders.length - activeCount})` },
        ].map((tab) => {
          const isSelected = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              style={{
                padding: '0.42rem 0.85rem',
                borderRadius: '8px',
                border: `1px solid ${isSelected ? '#1d3557' : '#cbd5e1'}`,
                background: isSelected ? '#1d3557' : '#ffffff',
                color: isSelected ? '#ffffff' : '#1e293b',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: isSelected ? '700' : '500',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && <p style={{ color: '#be123c', fontWeight: '600' }}>{error}</p>}

      {loading ? (
        <div
          style={{
            padding: '2rem',
            borderRadius: '12px',
            background: '#faf8f5',
            border: '1px solid #e2e8f0',
            color: '#64748b',
          }}
        >
          Loading your orders...
        </div>
      ) : visibleOrders.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '2.5rem 1.25rem',
            border: '1px dashed #cbd5e1',
            borderRadius: '12px',
            background: '#faf8f5',
          }}
        >
          <p style={{ margin: '0 0 0.85rem 0', color: '#475569' }}>
            {orders.length === 0
              ? "You haven't placed any orders yet."
              : `No ${statusFilter.toLowerCase()} orders found.`}
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '0.58rem 1.05rem',
              borderRadius: '8px',
              border: 'none',
              background: '#e63946',
              color: '#ffffff',
              cursor: 'pointer',
              fontWeight: '700',
            }}
          >
            Order a Pizza
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {visibleOrders.map((order) => {
            const currentStatus = order.orderStatus || 'Order Received';
            const badgeStyle = getStatusBadgeStyle(currentStatus);
            const isDelivered = currentStatus === 'Delivered';
            const isPaid = order.paymentStatus === 'Paid';
            const reviewItems = extractReviewableItems(order);
            const hasItems = Array.isArray(order.items) && order.items.length > 0;

            return (
              <div
                key={order._id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.15rem 1.25rem',
                  background: '#ffffff',
                  boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <strong style={{ color: '#1d3557', fontSize: '1rem' }}>
                      Order #{String(order._id).slice(-6).toUpperCase()}
                    </strong>

                    <span
                      style={{
                        padding: '0.22rem 0.65rem',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        background: badgeStyle.bg,
                        color: badgeStyle.color,
                        border: `1px solid ${badgeStyle.border}`,
                      }}
                    >
                      {currentStatus}
                    </span>

                    <span
                      style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: '999px',
                        fontSize: '0.76rem',
                        fontWeight: '600',
                        background: isPaid ? '#dcfce7' : '#ffe5e7',
                        color: isPaid ? '#15803d' : '#be123c',
                      }}
                    >
                      {order.paymentStatus || 'Pending'}
                    </span>
                  </div>

                  <strong style={{ fontSize: '1.08rem', color: '#1d3557' }}>
                    ₹{order.totalAmount}
                  </strong>
                </div>

                <p style={{ margin: '0.35rem 0', color: '#334155', fontSize: '0.92rem' }}>
                  <strong>Items:</strong>{' '}
                  {hasItems ? order.items.map(formatOrderItem).join(', ') : 'Pizza Order'}
                </p>

                {order.createdAt && (
                  <p style={{ margin: '0.25rem 0 0.8rem 0', color: '#64748b', fontSize: '0.82rem' }}>
                    Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
                  </p>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    paddingTop: '0.7rem',
                    borderTop: '1px solid #f1f5f9',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {isDelivered &&
                      reviewItems.slice(0, 2).map((pizzaItem) => (
                        <button
                          key={pizzaItem._id}
                          type="button"
                          onClick={() => setReviewTargetPizza(pizzaItem)}
                          style={{
                            padding: '0.38rem 0.7rem',
                            borderRadius: '8px',
                            border: '1px solid #cbd5e1',
                            background: '#faf8f5',
                            color: '#1d3557',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            fontWeight: '600',
                          }}
                        >
                          ★ Review {pizzaItem.name}
                        </button>
                      ))}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {hasItems && (
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        style={{
                          padding: '0.48rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid #1d3557',
                          background: '#eef2ff',
                          color: '#1d3557',
                          cursor: 'pointer',
                          fontSize: '0.84rem',
                          fontWeight: '700',
                        }}
                      >
                        ↻ Reorder
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleTrackOrder(order._id)}
                      style={{
                        padding: '0.48rem 0.9rem',
                        borderRadius: '8px',
                        border: isDelivered ? '1px solid #cbd5e1' : 'none',
                        background: isDelivered ? '#f8fafc' : '#e63946',
                        color: isDelivered ? '#1d3557' : '#ffffff',
                        cursor: 'pointer',
                        fontSize: '0.84rem',
                        fontWeight: '700',
                      }}
                    >
                      {isDelivered ? 'View Order Status →' : 'Track Live Order →'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {reviewTargetPizza && (
        <ReviewModal
          pizza={reviewTargetPizza}
          onClose={() => setReviewTargetPizza(null)}
          onReviewSaved={() => setReviewTargetPizza(null)}
        />
      )}
    </div>
  );
};

export default OrderHistory;