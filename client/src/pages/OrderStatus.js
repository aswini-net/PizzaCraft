import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import API from '../services/api';

const ORDER_STAGES = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

const formatStageItem = (item) => {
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

const OrderStatus = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    setError('');
    try {
      const { data } = await API.get(`/orders/${orderId}`);
      setOrder(data.order || data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load order status.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (!orderId) return undefined;
    const socket = io(SOCKET_URL);

    socket.emit('joinOrderRoom', orderId);

    const handleRealtimeUpdate = (payload) => {
      const updated = payload?.order || payload;
      const targetId = updated?._id || payload?.orderId;
      if (String(targetId) !== String(orderId)) return;

      setOrder((prev) => ({
        ...prev,
        ...(typeof updated === 'object' ? updated : {}),
        orderStatus: payload?.orderStatus || updated?.orderStatus || prev?.orderStatus,
      }));
    };

    socket.on('orderStatusUpdated', handleRealtimeUpdate);
    socket.on('orderUpdated', handleRealtimeUpdate);

    return () => {
      socket.off('orderStatusUpdated', handleRealtimeUpdate);
      socket.off('orderUpdated', handleRealtimeUpdate);
      socket.disconnect();
    };
  }, [orderId]);

  const currentStatus = order?.orderStatus || 'Order Received';
  const activeStageIndex = useMemo(() => {
    const idx = ORDER_STAGES.indexOf(currentStatus);
    return idx >= 0 ? idx : 0;
  }, [currentStatus]);

  const isPaid = order?.paymentStatus === 'Paid';
  const isDelivered = currentStatus === 'Delivered';

  return (
    <div style={{ maxWidth: '820px', margin: '1.75rem auto', padding: '0 1rem' }}>
      <div
        style={{
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: 'clamp(1rem, 3vw, 1.65rem)',
          boxShadow: '0 2px 8px rgba(29, 53, 87, 0.05)',
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2 style={{ margin: 0, color: '#1d3557', fontSize: '1.45rem' }}>
              Live Order Tracker
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
              Order #{String(orderId || '').slice(-6).toUpperCase()} · Real-time status updates
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={fetchOrder}
              style={{
                padding: '0.48rem 0.9rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#1d3557',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.86rem',
              }}
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={() => navigate('/my-orders')}
              style={{
                padding: '0.48rem 0.95rem',
                borderRadius: '8px',
                border: 'none',
                background: '#1d3557',
                color: '#ffffff',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '0.86rem',
              }}
            >
              Order History
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '0.7rem 1rem',
              borderRadius: '10px',
              background: '#ffe5e7',
              color: '#be123c',
              border: '1px solid #fecdd3',
              fontWeight: '600',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div
            style={{
              padding: '1.75rem',
              borderRadius: '12px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              color: '#64748b',
            }}
          >
            Loading live order status...
          </div>
        ) : !order ? (
          <div
            style={{
              padding: '2rem 1.25rem',
              borderRadius: '12px',
              background: '#ffffff',
              border: '1px dashed #cbd5e1',
              textAlign: 'center',
            }}
          >
            <p style={{ margin: '0 0 0.85rem 0', color: '#475569' }}>
              Order details were not found.
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              style={{
                padding: '0.55rem 1.05rem',
                borderRadius: '8px',
                border: 'none',
                background: '#e63946',
                color: '#ffffff',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              Back to Menu
            </button>
          </div>
        ) : (
          <>
            {/* Status Banner Card */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '1rem 1.15rem',
                borderRadius: '12px',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                marginBottom: '1.25rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    padding: '0.28rem 0.75rem',
                    borderRadius: '999px',
                    background: isDelivered ? '#dcfce7' : '#fff1f2',
                    color: isDelivered ? '#15803d' : '#e63946',
                    border: `1px solid ${isDelivered ? '#bbf7d0' : '#fecdd3'}`,
                    fontSize: '0.82rem',
                    fontWeight: '700',
                  }}
                >
                  {currentStatus}
                </span>

                <span
                  style={{
                    padding: '0.26rem 0.7rem',
                    borderRadius: '999px',
                    background: isPaid ? '#dcfce7' : '#eef2ff',
                    color: isPaid ? '#15803d' : '#1d3557',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                  }}
                >
                  {order.paymentStatus || 'Pending'}
                </span>
              </div>

              <strong style={{ fontSize: '1.15rem', color: '#1d3557' }}>
                Total: ₹{order.totalAmount}
              </strong>
            </div>

            {/* 4-Stage Progress Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
                gap: '0.7rem',
                marginBottom: '1.35rem',
              }}
            >
              {ORDER_STAGES.map((stage, idx) => {
                const isCompleted = idx < activeStageIndex || (isDelivered && idx === activeStageIndex);
                const isCurrent = idx === activeStageIndex && !isDelivered;

                let cardBg = '#ffffff';
                let cardBorder = '#e2e8f0';
                let titleColor = '#64748b';
                let badgeText = 'Upcoming';
                let badgeBg = '#f1f5f9';
                let badgeColor = '#64748b';

                if (isCurrent) {
                  cardBg = '#1d3557';
                  cardBorder = '#e63946';
                  titleColor = '#ffffff';
                  badgeText = 'In Progress';
                  badgeBg = '#ffe5e7';
                  badgeColor = '#e63946';
                } else if (isCompleted) {
                  cardBg = '#f0fdf4';
                  cardBorder = '#bbf7d0';
                  titleColor = '#15803d';
                  badgeText = 'Done';
                  badgeBg = '#dcfce7';
                  badgeColor = '#15803d';
                }

                return (
                  <div
                    key={stage}
                    style={{
                      padding: '0.9rem 1rem',
                      borderRadius: '12px',
                      background: cardBg,
                      border: `1.5px solid ${cardBorder}`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.78rem', fontWeight: '700', color: isCurrent ? '#cbd5e1' : '#64748b' }}>
                        Step {idx + 1}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: '700',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '999px',
                          background: badgeBg,
                          color: badgeColor,
                        }}
                      >
                        {badgeText}
                      </span>
                    </div>
                    <strong style={{ fontSize: '0.92rem', color: titleColor }}>{stage}</strong>
                  </div>
                );
              })}
            </div>

            {/* Items & Delivery Address Breakdown */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '0.9rem',
              }}
            >
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1rem 1.1rem',
                }}
              >
                <h4 style={{ margin: '0 0 0.55rem 0', color: '#1d3557' }}>Order Items</h4>
                {Array.isArray(order.items) && order.items.length > 0 ? (
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', color: '#334155', fontSize: '0.9rem', display: 'grid', gap: '0.35rem' }}>
                    {order.items.map((item, index) => (
                      <li key={item.cartKey || item._id || index}>{formatStageItem(item)}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.88rem' }}>Pizza Order</p>
                )}
              </div>

              <div
                style={{
                  background: '#eef2ff',
                  border: '1px solid #dbeafe',
                  borderRadius: '12px',
                  padding: '1rem 1.1rem',
                }}
              >
                <h4 style={{ margin: '0 0 0.55rem 0', color: '#1d3557' }}>Delivery Address</h4>
                {order.deliveryAddress ? (
                  <div style={{ fontSize: '0.88rem', color: '#334155', lineHeight: '1.45' }}>
                    <strong style={{ color: '#1d3557' }}>{order.deliveryAddress.street}</strong>
                    <div>
                      {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                    </div>
                  </div>
                ) : (
                  <p style={{ margin: 0, color: '#475569', fontSize: '0.88rem' }}>
                    Saved profile delivery address
                  </p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;