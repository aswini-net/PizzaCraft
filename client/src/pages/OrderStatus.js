import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import API from '../services/api';
import ToastBanner from '../components/ToastBanner';
import { playNotificationChime } from '../utils/notificationSound';

const STATUS_STAGES = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

const OrderStatus = () => {
  const { orderId } = useParams();
  const [status, setStatus] = useState('Order Received');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data } = await API.get(`/orders/${orderId}`);
        setStatus(data.orderStatus);
      } catch (err) {
        console.error('Error fetching order status:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();

    const socket = io(SOCKET_URL);
    socket.emit('joinOrderRoom', orderId);

    socket.on('orderStatusUpdated', (data) => {
      if (data.orderId === orderId) {
        setStatus(data.status);
        setToast({
          title: 'Order Status Updated',
          message: `Your pizza is now: ${data.status}`,
          variant: data.status === 'Delivered' ? 'success' : 'info',
        });
        if (soundEnabled) {
          playNotificationChime(data.status === 'Delivered' ? 'success' : 'info');
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId, soundEnabled]);

  const currentStageIndex = STATUS_STAGES.indexOf(status);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Order Status...</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '3rem auto', padding: '2rem', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', background: '#fff' }}>
      <ToastBanner notification={toast} onClose={() => setToast(null)} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <h2 style={{ margin: 0 }}>Real-Time Order Tracking</h2>
        <button
          type="button"
          onClick={() => setSoundEnabled((prev) => !prev)}
          style={{
            padding: '0.35rem 0.7rem',
            borderRadius: '4px',
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            color: '#1d3557',
            cursor: 'pointer',
            fontSize: '0.82rem',
            fontWeight: 'bold',
          }}
        >
          {soundEnabled ? '🔔 Sound On' : '🔕 Muted'}
        </button>
      </div>

      <p style={{ color: '#666' }}>Order ID: <strong>{orderId}</strong></p>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem', position: 'relative' }}>
        {STATUS_STAGES.map((stage, idx) => {
          const isCompleted = idx <= currentStageIndex;
          return (
            <div key={stage} style={{ flex: 1, textAlign: 'center', zIndex: 1 }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: isCompleted ? '#2a9d8f' : '#ccc',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 0.5rem auto',
                  fontWeight: 'bold',
                }}
              >
                {idx + 1}
              </div>
              <span style={{ fontSize: '0.85rem', color: isCompleted ? '#2a9d8f' : '#888', fontWeight: isCompleted ? 'bold' : 'normal' }}>
                {stage}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '3rem', padding: '1rem', background: '#e0f2fe', borderRadius: '6px' }}>
        Current Status: <strong style={{ color: '#0284c7' }}>{status}</strong>
      </div>
    </div>
  );
};

export default OrderStatus;