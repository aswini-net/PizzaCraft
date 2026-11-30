import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { totalCount, setIsCartOpen } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ background: '#1d3557', padding: '0.85rem 1.5rem', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Link to={user?.role === 'admin' ? '/admin/inventory' : '/dashboard'} style={{ color: '#fff', textDecoration: 'none', fontSize: '1.4rem', fontWeight: 'bold' }}>
        PizzaCraft 🍕
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
        {user?.role === 'admin' ? (
          <>
            <Link to="/admin/inventory" style={{ color: '#fff', textDecoration: 'none' }}>Inventory & Menu</Link>
            <Link to="/admin/orders" style={{ color: '#fff', textDecoration: 'none' }}>Orders</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" style={{ color: '#fff', textDecoration: 'none' }}>Menu</Link>
            <Link to="/customize" style={{ color: '#fff', textDecoration: 'none' }}>Custom Pizza</Link>
            <Link to="/my-orders" style={{ color: '#fff', textDecoration: 'none' }}>My Orders</Link>
            <Link to="/profile" style={{ color: '#fff', textDecoration: 'none' }}>Profile</Link>
            <button
              onClick={() => setIsCartOpen(true)}
              style={{ background: '#e63946', color: '#fff', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Cart ({totalCount})
            </button>
          </>
        )}

        <button
          onClick={handleLogout}
          style={{ background: 'transparent', color: '#ffb703', border: '1px solid #ffb703', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;