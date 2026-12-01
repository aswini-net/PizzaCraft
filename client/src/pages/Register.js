import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const { data } = await API.post('/auth/register', { name, email, password });
      setMessage(data.message || 'Registration successful! Check your email to verify your account.');
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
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
              background: '#eef2ff',
              color: '#1d3557',
              fontSize: '0.75rem',
              fontWeight: '700',
              marginBottom: '0.45rem',
            }}
          >
            New Member
          </span>
          <h1 style={{ margin: 0, color: '#1d3557', fontSize: '2rem', fontWeight: '800' }}>
            PizzaCraft 🍕
          </h1>
          <p style={{ margin: '0.35rem 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>
            Join now to build, order, and track your pizzas.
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
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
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
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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
              Password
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
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            paddingTop: '1.1rem',
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: '#64748b',
          }}
        >
          Already have an account?{' '}
          <Link
            to="/login"
            style={{
              color: '#1d3557',
              background: '#eef2ff',
              padding: '0.28rem 0.65rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: '700',
            }}
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;