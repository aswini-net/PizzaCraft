import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import API from '../services/api';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await API.post(`/auth/reset-password/${token}`, { password });
      setMessage(data.message || 'Password reset successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset link is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#faf8f5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1rem, 4vw, 2rem)',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          background: '#ffffff',
          borderRadius: '14px',
          padding: 'clamp(1.5rem, 4vw, 2.25rem)',
          boxShadow: '0 8px 24px rgba(29, 53, 87, 0.06)',
          border: '1px solid #e2e8f0',
          boxSizing: 'border-box',
        }}
      >
        {/* Brand Header */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '1.65rem',
            padding: '1rem',
            borderRadius: '12px',
            background: '#faf8f5',
            border: '1px solid #f1f5f9',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '0.2rem 0.65rem',
              borderRadius: '999px',
              background: '#fff1f2',
              color: '#e63946',
              fontSize: '0.75rem',
              fontWeight: '700',
              marginBottom: '0.45rem',
            }}
          >
            Set New Password
          </span>
          <h1 style={{ margin: 0, color: '#1d3557', fontSize: '1.85rem', fontWeight: '800' }}>
            Reset Password 🍕
          </h1>
          <p style={{ margin: '0.35rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>
            Choose a strong new password for your PizzaCraft account.
          </p>
        </div>

        {message && (
          <div
            style={{
              background: '#dcfce7',
              color: '#15803d',
              border: '1px solid #bbf7d0',
              padding: '0.75rem 0.9rem',
              borderRadius: '10px',
              fontSize: '0.88rem',
              fontWeight: '600',
              marginBottom: '1.15rem',
              textAlign: 'center',
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              background: '#ffe5e7',
              color: '#be123c',
              border: '1px solid #fecdd3',
              padding: '0.75rem 0.9rem',
              borderRadius: '10px',
              fontSize: '0.88rem',
              fontWeight: '600',
              marginBottom: '1.15rem',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: '700', color: '#1d3557', marginBottom: '0.38rem' }}>
              New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              style={{
                width: '100%',
                padding: '0.7rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#faf8f5',
                color: '#1d3557',
                boxSizing: 'border-box',
                fontSize: '0.94rem',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: '700', color: '#1d3557', marginBottom: '0.38rem' }}>
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your new password"
              style={{
                width: '100%',
                padding: '0.7rem 0.8rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#faf8f5',
                color: '#1d3557',
                boxSizing: 'border-box',
                fontSize: '0.94rem',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.82rem',
              background: '#e63946',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '0.98rem',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '0.35rem',
              boxShadow: '0 4px 12px rgba(230, 57, 70, 0.22)',
            }}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.1rem',
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center',
            fontSize: '0.88rem',
          }}
        >
          <Link
            to="/login"
            style={{
              color: '#1d3557',
              background: '#eef2ff',
              padding: '0.32rem 0.75rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '700',
            }}
          >
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;