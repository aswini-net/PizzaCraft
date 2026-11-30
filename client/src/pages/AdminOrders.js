import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import API from '../services/api';
import ToastBanner from '../components/ToastBanner';
import { playNotificationChime } from '../utils/notificationSound';

const ORDER_STATUSES = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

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
    <div style={{ maxWidth: '1050px', margin: '2rem auto', padding: '0 1rem' }}>
      <ToastBanner notification={toast} onClose={() => setToast(null)} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>Admin Order Management</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            style={{
              padding: '0.45rem 0.85rem',
              borderRadius: '4px',
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#1d3557',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 'bold',
            }}
          >
            {soundEnabled ? '🔔 Sound On' : '🔕 Muted'}
          </button>
          <button onClick={fetchOrders} style={{ padding: '0.45rem 0.9rem', cursor: 'pointer' }}>
            Refresh Orders
          </button>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
          marginTop: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', background: '#f8fafc' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Total Revenue (Paid)</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#15803d', marginTop: '0.3rem' }}>
            ₹{analytics.totalRevenue}
          </div>
        </div>

        <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', background: '#f8fafc' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Total Orders</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1d3557', marginTop: '0.3rem' }}>
            {analytics.totalOrders}
          </div>
        </div>

        <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', background: '#f8fafc' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Active Orders</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0284c7', marginTop: '0.3rem' }}>
            {analytics.activeOrders}
          </div>
        </div>

        <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', background: '#f8fafc' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Most Ordered Item</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#e63946', marginTop: '0.45rem' }}>
            {analytics.topItem}
          </div>
        </div>
      </div>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p style={{ color: '#666' }}>No orders placed yet.</p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
          {orders.map((order) => (
            <div
              key={order._id}
              style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}
            >
              <div>
                <p style={{ margin: 0 }}>
                  <strong>Order ID:</strong> {order._id}
                </p>
                <p style={{ margin: '0.25rem 0', color: '#555' }}>
                  <strong>Customer:</strong> {order.user?.name || order.user?.email || 'Customer'} ·{' '}
                  <strong>Payment:</strong> {order.paymentStatus || 'Pending'} ·{' '}
                  <strong>Total:</strong> ₹{order.totalAmount}
                </p>
                {order.deliveryAddress && (
                  <p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: '#555' }}>
                    <strong>Deliver to:</strong> {order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                  </p>
                )}
                {Array.isArray(order.items) && order.items.length > 0 && (
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: '#444' }}>
                    <strong>Items:</strong>{' '}
                    {order.items
                      .map((item) =>
                        item.name
                          ? `${item.name}${item.quantity ? ` (x${item.quantity})` : ''}`
                          : `Custom (${item.base?.name || 'Base'}, ${item.cheese?.name || 'Cheese'})`
                      )
                      .join(', ')}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <label htmlFor={`status-${order._id}`}>
                  <strong>Status:</strong>
                </label>
                <select
                  id={`status-${order._id}`}
                  value={order.orderStatus || 'Order Received'}
                  disabled={updatingId === order._id}
                  onChange={(e) => handleStatusChange(order._id, e.target.value)}
                  style={{ padding: '0.45rem', borderRadius: '4px' }}
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;