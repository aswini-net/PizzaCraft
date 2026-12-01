import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const navLinkStyle = ({ isActive }) => ({
  color: isActive ? '#1d3557' : '#f8fafc',
  background: isActive ? '#faf8f5' : 'transparent',
  textDecoration: 'none',
  padding: '0.42rem 0.8rem',
  borderRadius: '8px',
  fontSize: '0.9rem',
  fontWeight: isActive ? '700' : '500',
  transition: 'background 0.15s ease, color 0.15s ease',
});

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { totalCount, setIsCartOpen } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav
      style={{
        background: '#1d3557',
        padding: '0.85rem clamp(1rem, 3vw, 1.75rem)',
        color: '#ffffff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem 1.25rem',
        borderBottom: '1px solid rgba(250, 248, 245, 0.14)',
        boxShadow: '0 2px 8px rgba(29, 53, 87, 0.12)',
      }}
    >
      <Link
        to={user?.role === 'admin' ? '/admin/inventory' : '/dashboard'}
        style={{
          color: '#faf8f5',
          textDecoration: 'none',
          fontSize: '1.35rem',
          fontWeight: '700',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
        }}
      >
        <span>PizzaCraft</span>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: '700',
            background: '#ffe5e7',
            color: '#e63946',
            padding: '0.18rem 0.5rem',
            borderRadius: '999px',
          }}
        >
          🍕
        </span>
      </Link>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem 0.75rem',
        }}
      >
        {user?.role === 'admin' ? (
          <>
            <NavLink to="/admin/inventory" style={navLinkStyle}>
              Inventory &amp; Menu
            </NavLink>
            <NavLink to="/admin/orders" style={navLinkStyle}>
              Orders
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/dashboard" style={navLinkStyle}>
              Menu
            </NavLink>
            <NavLink to="/customize" style={navLinkStyle}>
              Custom Pizza
            </NavLink>
            <NavLink to="/my-orders" style={navLinkStyle}>
              My Orders
            </NavLink>
            <NavLink to="/profile" style={navLinkStyle}>
              Profile
            </NavLink>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              style={{
                background: '#e63946',
                color: '#ffffff',
                border: 'none',
                padding: '0.45rem 0.9rem',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '0.88rem',
              }}
            >
              Cart ({totalCount})
            </button>
          </>
        )}

        <button
          type="button"
          onClick={handleLogout}
          style={{
            background: '#faf8f5',
            color: '#1d3557',
            border: '1px solid #e2e8f0',
            padding: '0.44rem 0.85rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.86rem',
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;