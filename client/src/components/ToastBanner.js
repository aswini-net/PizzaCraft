import React, { useEffect } from 'react';

const ToastBanner = ({ notification, onClose }) => {
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification, onClose]);

  if (!notification) return null;

  const isSuccess = notification.variant === 'success';

  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        top: '1.25rem',
        right: '1.25rem',
        zIndex: 2000,
        maxWidth: '360px',
        background: '#ffffff',
        borderLeft: `5px solid ${isSuccess ? '#2a9d8f' : '#e63946'}`,
        borderRadius: '8px',
        padding: '0.9rem 1rem',
        boxShadow: '0 10px 25px rgba(29, 53, 87, 0.14)',
        borderTop: '1px solid #e2e8f0',
        borderRight: '1px solid #e2e8f0',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: '0.75rem',
      }}
    >
      <div>
        <div style={{ fontWeight: '700', color: '#1d3557', fontSize: '0.92rem' }}>
          {notification.title}
        </div>
        {notification.message && (
          <div style={{ color: '#475569', fontSize: '0.84rem', marginTop: '0.2rem' }}>
            {notification.message}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        style={{
          background: 'transparent',
          border: 'none',
          color: '#64748b',
          cursor: 'pointer',
          fontSize: '1rem',
          lineHeight: 1,
          padding: 0,
        }}
      >
        ✕
      </button>
    </div>
  );
};

export default ToastBanner;