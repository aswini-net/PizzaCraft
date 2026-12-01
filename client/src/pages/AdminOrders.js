import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import API from '../services/api';
import ToastBanner from '../components/ToastBanner';
import { playNotificationChime } from '../utils/notificationSound';

const ORDER_STATUSES = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];
const FILTER_TABS = ['All', ...ORDER_STATUSES];
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

const STATUS_PILL_STYLES = {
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

const getStatusPillStyle = (status) =>
  STATUS_PILL_STYLES[status] || {
    bg: '#f1f5f9',
    color: '#334155',
    border: '#cbd5e1',
  };

const getOrderItemsText = (order) => {
  if (!Array.isArray(order.items)) return '';
  return order.items
    .map((item) =>
      item.name
        ? `${item.name}${item.quantity ? ` (x${item.quantity})` : ''}`
        : `Custom (${item.base?.name || 'Base'}, ${item.cheese?.name || 'Cheese'})`
    )
    .join(', ');
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/orders');
      setOrders(Array.isArray(data) ? data : data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on('newOrder', (incomingOrder) => {
      const orderObj = incomingOrder?.order || incomingOrder;
      if (!orderObj?._id) return;

      setOrders((prev) => {
        if (prev.some((o) => o._id === orderObj._id)) return prev;
        return [orderObj, ...prev];
      });

      setToast({
        title: 'New Order Received',
        message: `Order #${orderObj._id.slice(-6)} · ₹${orderObj.totalAmount ?? ''}`,
        variant: 'info',
      });

      if (soundEnabled) {
        playNotificationChime('info');
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [soundEnabled]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setError('');
    try {
      await API.patch(`/orders/${orderId}/status`, { orderStatus: newStatus });
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? { ...order, orderStatus: newStatus } : order))
      );
      setToast({
        title: 'Status Updated',
        message: `Order #${orderId.slice(-6)} marked as "${newStatus}".`,
        variant: 'success',
      });
      if (soundEnabled) {
        playNotificationChime('success');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = { All: orders.length };
    ORDER_STATUSES.forEach((st) => {
      counts[st] = orders.filter((o) => (o.orderStatus || 'Order Received') === st).length;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const currentStatus = order.orderStatus || 'Order Received';
      if (statusFilter !== 'All' && currentStatus !== statusFilter) {
        return false;
      }

      if (!q) return true;

      const orderIdMatch = String(order._id || '').toLowerCase().includes(q);
      const customerMatch = `${order.user?.name || ''} ${order.user?.email || ''}`
        .toLowerCase()
        .includes(q);
      const itemsMatch = getOrderItemsText(order).toLowerCase().includes(q);

      return orderIdMatch || customerMatch || itemsMatch;
    });
  }, [orders, statusFilter, searchQuery]);

  const analytics = useMemo(() => {
    const totalOrders = orders.length;
    const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const activeOrders = orders.filter((o) => o.orderStatus !== 'Delivered').length;

    const itemCounts = {};
    orders.forEach((order) => {
      if (!Array.isArray(order.items)) return;
      order.items.forEach((item) => {
        const label = item.name
          ? item.name
          : `Custom (${item.base?.name || 'Base'})`;
        const qty = Number(item.quantity || 1);
        itemCounts[label] = (itemCounts[label] || 0) + qty;
      });
    });

    let topItem = '—';
    let topCount = 0;
    Object.entries(itemCounts).forEach(([name, count]) => {
      if (count > topCount) {
        topItem = name;
        topCount = count;
      }
    });

    return {
      totalRevenue,
      totalOrders,
      activeOrders,
      topItem: topCount > 0 ? `${topItem} (${topCount})` : '—',
    };
  }, [orders]);

  return (
    <div style={{ maxWidth: '1060px', margin: '1.75rem auto', padding: '0 1rem' }}>
      <ToastBanner notification={toast} onClose={() => setToast(null)} />

      {/* Header Card */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.85rem',
          padding: '1.15rem 1.3rem',
          borderRadius: '14px',
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#1d3557', fontSize: '1.45rem' }}>
            Admin Order Management
          </h2>
          <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Track live kitchen orders, update delivery stages, and monitor revenue.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: soundEnabled ? '#eef2ff' : '#ffffff',
              color: '#1d3557',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: '700',
            }}
          >
            {soundEnabled ? '🔔 Sound On' : '🔕 Muted'}
          </button>
          <button
            type="button"
            onClick={fetchOrders}
            style={{
              padding: '0.5rem 0.95rem',
              borderRadius: '8px',
              border: 'none',
              background: '#1d3557',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: '700',
            }}
          >
            Refresh Orders
          </button>
        </div>
      </div>

      {/* Pastel Analytics Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))',
          gap: '1rem',
          marginTop: '1.15rem',
          marginBottom: '1.35rem',
        }}
      >
        <div
          style={{
            border: '1px solid #bbf7d0',
            borderRadius: '12px',
            padding: '1.05rem',
            background: '#f0fdf4',
            boxShadow: '0 2px 6px rgba(29, 53, 87, 0.03)',
          }}
        >
          <div style={{ fontSize: '0.84rem', color: '#166534', fontWeight: '600' }}>Total Revenue (Paid)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#15803d', marginTop: '0.3rem' }}>
            ₹{analytics.totalRevenue}
          </div>
        </div>

        <div
          style={{
            border: '1px solid #dbeafe',
            borderRadius: '12px',
            padding: '1.05rem',
            background: '#eef2ff',
            boxShadow: '0 2px 6px rgba(29, 53, 87, 0.03)',
          }}
        >
          <div style={{ fontSize: '0.84rem', color: '#1d3557', fontWeight: '600' }}>Total Orders</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1d3557', marginTop: '0.3rem' }}>
            {analytics.totalOrders}
          </div>
        </div>

        <div
          style={{
            border: '1px solid #ddd6fe',
            borderRadius: '12px',
            padding: '1.05rem',
            background: '#f5f3ff',
            boxShadow: '0 2px 6px rgba(29, 53, 87, 0.03)',
          }}
        >
          <div style={{ fontSize: '0.84rem', color: '#6d28d9', fontWeight: '600' }}>Active Orders</div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#6d28d9', marginTop: '0.3rem' }}>
            {analytics.activeOrders}
          </div>
        </div>

        <div
          style={{
            border: '1px solid #fecdd3',
            borderRadius: '12px',
            padding: '1.05rem',
            background: '#fff1f2',
            boxShadow: '0 2px 6px rgba(29, 53, 87, 0.03)',
          }}
        >
          <div style={{ fontSize: '0.84rem', color: '#be123c', fontWeight: '600' }}>Most Ordered Item</div>
          <div style={{ fontSize: '1.08rem', fontWeight: '700', color: '#e63946', marginTop: '0.45rem' }}>
            {analytics.topItem}
          </div>
        </div>
      </div>

      {/* Search & Status Filter Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.85rem 1rem',
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          marginBottom: '1.15rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                style={{
                  padding: '0.42rem 0.8rem',
                  borderRadius: '8px',
                  border: `1px solid ${active ? '#1d3557' : '#cbd5e1'}`,
                  background: active ? '#1d3557' : '#ffffff',
                  color: active ? '#ffffff' : '#1d3557',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                  fontWeight: active ? '700' : '500',
                }}
              >
                {tab} ({statusCounts[tab] ?? 0})
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flex: '1 1 240px', maxWidth: '340px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID, customer, or pizza..."
            aria-label="Search orders"
            style={{
              width: '100%',
              padding: '0.48rem 0.72rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              fontSize: '0.88rem',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                padding: '0.48rem 0.7rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#1d3557',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: '600',
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: '0.65rem 1rem',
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
            background: '#faf8f5',
            border: '1px solid #e2e8f0',
            color: '#64748b',
          }}
        >
          Loading orders...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '2.25rem 1.25rem',
            border: '1px dashed #cbd5e1',
            borderRadius: '12px',
            background: '#faf8f5',
            color: '#64748b',
          }}
        >
          <p style={{ margin: '0 0 0.85rem 0', color: '#475569' }}>
            {orders.length === 0 ? 'No orders placed yet.' : 'No orders match your current search or filter.'}
          </p>
          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setSearchQuery('');
              }}
              style={{
                padding: '0.5rem 0.95rem',
                background: '#e63946',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '700',
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          {filteredOrders.map((order) => {
            const currentStatus = order.orderStatus || 'Order Received';
            const pillStyle = getStatusPillStyle(currentStatus);
            const isPaid = order.paymentStatus === 'Paid';
            const itemsText = getOrderItemsText(order);

            return (
              <div
                key={order._id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.1rem 1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  background: '#ffffff',
                  boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
                }}
              >
                <div style={{ flex: '1 1 360px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                    <strong style={{ color: '#1d3557', fontSize: '0.98rem' }}>
                      Order #{String(order._id).slice(-6).toUpperCase()}
                    </strong>

                    <span
                      style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: '999px',
                        fontSize: '0.76rem',
                        fontWeight: '700',
                        background: pillStyle.bg,
                        color: pillStyle.color,
                        border: `1px solid ${pillStyle.border}`,
                      }}
                    >
                      {currentStatus}
                    </span>

                    <span
                      style={{
                        padding: '0.2rem 0.58rem',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        background: isPaid ? '#dcfce7' : '#ffe5e7',
                        color: isPaid ? '#15803d' : '#be123c',
                      }}
                    >
                      {order.paymentStatus || 'Pending'}
                    </span>
                  </div>

                  <p style={{ margin: '0.25rem 0', color: '#334155', fontSize: '0.9rem' }}>
                    <strong>Customer:</strong> {order.user?.name || order.user?.email || 'Customer'} ·{' '}
                    <strong>Total:</strong> <span style={{ color: '#1d3557', fontWeight: '700' }}>₹{order.totalAmount}</span>
                  </p>
                  {order.deliveryAddress && (
                    <p style={{ margin: '0.25rem 0', fontSize: '0.84rem', color: '#475569' }}>
                      <strong>Deliver to:</strong> {order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                    </p>
                  )}
                  {itemsText && (
                    <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.88rem', color: '#334155', background: '#faf8f5', padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                      <strong>Items:</strong> {itemsText}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '10px',
                    background: '#faf8f5',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <label htmlFor={`status-${order._id}`} style={{ fontSize: '0.85rem', color: '#1d3557' }}>
                    <strong>Status:</strong>
                  </label>
                  <select
                    id={`status-${order._id}`}
                    value={currentStatus}
                    disabled={updatingId === order._id}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    style={{
                      padding: '0.45rem 0.6rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#1d3557',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;