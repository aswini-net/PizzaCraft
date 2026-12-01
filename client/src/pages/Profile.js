import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import API from '../services/api';

const AVAILABLE_COUPONS = [
  { code: 'FIRST50', discount: '50% OFF', desc: 'Up to ₹150 on your first order' },
  { code: 'PIZZA20', discount: '20% OFF', desc: 'Up to ₹200 on orders above ₹400' },
  { code: 'FLAT100', discount: 'FLAT ₹100 OFF', desc: 'Flat discount on orders above ₹500' },
];

const Profile = () => {
  const { user, login, logout } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [stats, setStats] = useState({ totalOrders: 0, activeOrdersCount: 0, latestActiveOrder: null, recentOrders: [] });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Profile Edit State
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [isEditingName, setIsEditingName] = useState(false);

  // Password State
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMessage, setPwdMessage] = useState('');
  const [pwdError, setPwdError] = useState('');

  // Address State
  const [showForm, setShowForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    tag: 'Home',
    isDefault: false,
  });

  // Modal States
  const [activeModal, setActiveModal] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [addrRes, favRes, statsRes] = await Promise.all([
        API.get('/users/addresses'),
        API.get('/users/favorites'),
        API.get('/users/dashboard-stats'),
      ]);
      setAddresses(addrRes.data);
      setFavorites(favRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await API.put('/users/profile', { name: nameInput });
      const token = localStorage.getItem('token');
      login(data, token);
      setMessage('Name updated successfully!');
      setIsEditingName(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update name.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdMessage('');
    try {
      const { data } = await API.put('/users/change-password', {
        currentPassword,
        newPassword,
      });
      setPwdMessage(data.message || 'Password changed!');
      setCurrentPassword('');
      setNewPassword('');
      setShowPasswordForm(false);
    } catch (err) {
      setPwdError(err.response?.data?.message || 'Failed to change password.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await API.delete('/users/account');
      logout();
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete account.');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await API.post('/users/addresses', newAddr);
      setAddresses(data);
      setMessage('Address saved successfully!');
      setNewAddr({ street: '', city: '', state: '', pincode: '', tag: 'Home', isDefault: false });
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add address.');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    setError('');
    setMessage('');
    try {
      const { data } = await API.delete(`/users/addresses/${addressId}`);
      setAddresses(data);
      setMessage('Address removed.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete address.');
    }
  };

  const handleSetDefault = async (addressId) => {
    setError('');
    setMessage('');
    try {
      const { data } = await API.put(`/users/addresses/${addressId}/default`);
      setAddresses(data);
      setMessage('Default delivery address updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not set default address.');
    }
  };

  const handleRemoveFavorite = async (favId) => {
    try {
      const { data } = await API.delete(`/users/favorites/${favId}`);
      setFavorites(data);
    } catch (err) {
      console.error('Could not remove favorite:', err);
    }
  };

  const handleAddFavToCart = (fav) => {
    addToCart(
      {
        id: fav.pizzaId || fav._id,
        name: fav.name,
        price: fav.price,
        type: fav.type || 'preset',
        base: fav.base,
        sauce: fav.sauce,
        cheese: fav.cheese,
        veggies: fav.veggies,
        quantity: 1,
      },
      true
    );
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '1.75rem auto', padding: '0 1rem' }}>
      {/* User Header Profile Card */}
      <div
        style={{
          background: '#faf8f5',
          borderRadius: '14px',
          padding: 'clamp(1.1rem, 3vw, 1.65rem)',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 8px rgba(29, 53, 87, 0.05)',
          marginBottom: '1.35rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: '#1d3557',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.45rem',
              fontWeight: '700',
              border: '3px solid #ffe5e7',
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            {!isEditingName ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, color: '#1d3557', fontSize: '1.4rem' }}>{user?.name || 'Customer Profile'}</h2>
                <button
                  type="button"
                  onClick={() => setIsEditingName(true)}
                  style={{
                    background: '#fff1f2',
                    border: '1px solid #fecdd3',
                    borderRadius: '6px',
                    padding: '0.2rem 0.55rem',
                    color: '#e63946',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                  }}
                >
                  Edit
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdateName} style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  style={{ padding: '0.4rem 0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                  required
                />
                <button
                  type="submit"
                  style={{ padding: '0.4rem 0.7rem', background: '#1d3557', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.84rem' }}
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingName(false)}
                  style={{ padding: '0.4rem 0.7rem', background: '#ffffff', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontSize: '0.84rem' }}
                >
                  Cancel
                </button>
              </form>
            )}
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.92rem' }}>{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPasswordForm(!showPasswordForm)}
          style={{
            padding: '0.52rem 0.95rem',
            background: '#1d3557',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.86rem',
            cursor: 'pointer',
            fontWeight: '700',
          }}
        >
          {showPasswordForm ? 'Close Password Form' : 'Change Password'}
        </button>
      </div>

      {message && (
        <div style={{ padding: '0.65rem 1rem', borderRadius: '10px', background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0', fontWeight: '600', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {message}
        </div>
      )}
      {error && (
        <div style={{ padding: '0.65rem 1rem', borderRadius: '10px', background: '#ffe5e7', color: '#be123c', border: '1px solid #fecdd3', fontWeight: '600', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}
      {pwdMessage && (
        <div style={{ padding: '0.65rem 1rem', borderRadius: '10px', background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0', fontWeight: '600', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {pwdMessage}
        </div>
      )}
      {pwdError && (
        <div style={{ padding: '0.65rem 1rem', borderRadius: '10px', background: '#ffe5e7', color: '#be123c', border: '1px solid #fecdd3', fontWeight: '600', marginBottom: '1rem', fontSize: '0.9rem' }}>
          {pwdError}
        </div>
      )}

      {/* Change Password Form */}
      {showPasswordForm && (
        <form
          onSubmit={handleChangePassword}
          style={{
            background: '#ffffff',
            padding: '1.2rem',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
            marginBottom: '1.35rem',
            display: 'grid',
            gap: '0.75rem',
          }}
        >
          <h4 style={{ margin: 0, color: '#1d3557' }}>Change Account Password</h4>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="password"
              placeholder="Current Password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={{ flex: '1 1 200px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5' }}
            />
            <input
              type="password"
              placeholder="New Password (min 6 chars)"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ flex: '1 1 200px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#faf8f5' }}
            />
          </div>
          <button
            type="submit"
            style={{
              padding: '0.55rem 1rem',
              background: '#e63946',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '700',
              cursor: 'pointer',
              width: 'fit-content',
            }}
          >
            Update Password
          </button>
        </form>
      )}

      {/* Pastel Quick Stats Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <div style={{ background: '#eef2ff', padding: '1.05rem', borderRadius: '12px', border: '1px solid #dbeafe' }}>
          <div style={{ fontSize: '0.84rem', color: '#1d3557', fontWeight: '600' }}>Total Orders Placed</div>
          <div style={{ fontSize: '1.55rem', fontWeight: '700', color: '#1d3557', marginTop: '0.25rem' }}>
            {stats.totalOrders}
          </div>
          <button
            type="button"
            onClick={() => navigate('/my-orders')}
            style={{ background: 'none', border: 'none', color: '#e63946', padding: 0, marginTop: '0.45rem', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
          >
            View Order History →
          </button>
        </div>

        <div style={{ background: '#f5f3ff', padding: '1.05rem', borderRadius: '12px', border: '1px solid #ddd6fe' }}>
          <div style={{ fontSize: '0.84rem', color: '#6d28d9', fontWeight: '600' }}>Active / Live Orders</div>
          <div style={{ fontSize: '1.55rem', fontWeight: '700', color: '#6d28d9', marginTop: '0.25rem' }}>
            {stats.activeOrdersCount}
          </div>
          {stats.latestActiveOrder ? (
            <button
              type="button"
              onClick={() => navigate(`/order-status/${stats.latestActiveOrder._id}`)}
              style={{ background: 'none', border: 'none', color: '#e63946', padding: 0, marginTop: '0.45rem', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
            >
              Track Order Live →
            </button>
          ) : (
            <span style={{ fontSize: '0.82rem', color: '#64748b', display: 'block', marginTop: '0.45rem' }}>No order currently out for delivery.</span>
          )}
        </div>

        <div style={{ background: '#f0fdf4', padding: '1.05rem', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
          <div style={{ fontSize: '0.84rem', color: '#166534', fontWeight: '600' }}>Saved Addresses</div>
          <div style={{ fontSize: '1.55rem', fontWeight: '700', color: '#15803d', marginTop: '0.25rem' }}>
            {addresses.length}
          </div>
          <span style={{ fontSize: '0.82rem', color: '#475569', display: 'block', marginTop: '0.45rem' }}>
            Default: {addresses.find((a) => a.isDefault)?.tag || 'None set'}
          </span>
        </div>
      </div>

      {/* Saved Favorite Pizzas */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ margin: '0 0 0.8rem 0', color: '#1d3557', fontSize: '1.15rem' }}>Saved Favorite Pizzas ❤️</h3>
        {favorites.length === 0 ? (
          <p style={{ color: '#64748b', background: '#faf8f5', padding: '1.1rem', borderRadius: '12px', border: '1px dashed #cbd5e1', fontSize: '0.9rem', margin: 0 }}>
            No favorite pizzas saved yet. Click ❤️ on any menu item or custom pizza to save it here for 1-click ordering!
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))', gap: '0.9rem' }}>
            {favorites.map((fav) => (
              <div
                key={fav._id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '0.95rem 1.05rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 5px rgba(29, 53, 87, 0.03)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                    <strong style={{ color: '#1d3557' }}>{fav.name}</strong>
                    <strong style={{ color: '#e63946' }}>₹{fav.price}</strong>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0.35rem 0 0.8rem 0' }}>
                    {fav.description || `${fav.type === 'custom' ? 'Custom pizza creation' : 'Preset favorite'}`}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => handleAddFavToCart(fav)}
                    style={{ flex: 1, padding: '0.45rem', background: '#e63946', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer' }}
                  >
                    + Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(fav._id)}
                    aria-label={`Remove ${fav.name} from favorites`}
                    style={{ padding: '0.45rem 0.65rem', background: '#fff1f2', color: '#be123c', border: '1px solid #fecdd3', borderRadius: '8px', fontSize: '0.82rem', fontWeight: '700', cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Available Coupons Section */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ margin: '0 0 0.8rem 0', color: '#1d3557', fontSize: '1.15rem' }}>Available Promo Offers</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(245px, 1fr))', gap: '0.9rem' }}>
          {AVAILABLE_COUPONS.map((coupon) => {
            const isCopied = copiedCode === coupon.code;
            return (
              <div
                key={coupon.code}
                style={{
                  background: '#faf8f5',
                  border: '1px dashed #e63946',
                  borderRadius: '12px',
                  padding: '0.95rem 1.05rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                }}
              >
                <div>
                  <strong style={{ color: '#e63946', fontSize: '1rem' }}>{coupon.code}</strong>
                  <div style={{ fontWeight: '700', fontSize: '0.85rem', color: '#1d3557', marginTop: '0.15rem' }}>{coupon.discount}</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{coupon.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(coupon.code)}
                  style={{
                    padding: '0.4rem 0.72rem',
                    background: isCopied ? '#dcfce7' : '#ffffff',
                    color: isCopied ? '#15803d' : '#1d3557',
                    border: `1px solid ${isCopied ? '#bbf7d0' : '#cbd5e1'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: '700',
                  }}
                >
                  {isCopied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Delivery Addresses Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ margin: 0, color: '#1d3557', fontSize: '1.15rem' }}>Saved Delivery Addresses</h3>
          <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Manage your home, office, and default delivery locations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '0.52rem 1rem',
            background: '#e63946',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '700',
            cursor: 'pointer',
            fontSize: '0.86rem',
          }}
        >
          {showForm ? 'Cancel' : '+ Add Address'}
        </button>
      </div>

      {/* Add Address Form */}
      {showForm && (
        <form
          onSubmit={handleAddAddress}
          style={{
            background: '#faf8f5',
            padding: '1.2rem',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            marginBottom: '1.35rem',
            display: 'grid',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Address Tag (e.g. Home, Office)"
              value={newAddr.tag}
              onChange={(e) => setNewAddr({ ...newAddr, tag: e.target.value })}
              style={{ flex: '0 1 170px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
            />
            <input
              type="text"
              placeholder="Street / House No."
              required
              value={newAddr.street}
              onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
              style={{ flex: '1 1 220px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="City"
              required
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              style={{ flex: '1 1 140px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
            />
            <input
              type="text"
              placeholder="State"
              required
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
              style={{ flex: '1 1 140px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
            />
            <input
              type="text"
              placeholder="Pincode"
              required
              value={newAddr.pincode}
              onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
              style={{ flex: '0 1 120px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
            />
          </div>

          <label style={{ fontSize: '0.88rem', color: '#1d3557', display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={newAddr.isDefault}
              onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
            />
            Set as default delivery address
          </label>

          <button
            type="submit"
            style={{
              padding: '0.6rem 1rem',
              background: '#1d3557',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '700',
              cursor: 'pointer',
              width: 'fit-content',
            }}
          >
            Save Address
          </button>
        </form>
      )}

      {/* Address List */}
      {loading ? (
        <p style={{ color: '#64748b' }}>Loading addresses...</p>
      ) : addresses.length === 0 ? (
        <p style={{ color: '#64748b', background: '#faf8f5', padding: '1.5rem', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
          No saved addresses yet. Click "+ Add Address" above to save your first location!
        </p>
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem', marginBottom: '2rem' }}>
          {addresses.map((addr) => (
            <div
              key={addr._id}
              style={{
                background: '#ffffff',
                border: addr.isDefault ? '2px solid #1d3557' : '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '1.05rem 1.2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                boxShadow: '0 2px 5px rgba(29, 53, 87, 0.03)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      background: '#eef2ff',
                      color: '#1d3557',
                      fontSize: '0.75rem',
                      fontWeight: '700',
                      padding: '0.18rem 0.55rem',
                      borderRadius: '999px',
                    }}
                  >
                    {addr.tag || 'Home'}
                  </span>
                  {addr.isDefault && (
                    <span
                      style={{
                        background: '#dcfce7',
                        color: '#15803d',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        padding: '0.18rem 0.55rem',
                        borderRadius: '999px',
                      }}
                    >
                      Default Address
                    </span>
                  )}
                </div>
                <div style={{ marginTop: '0.4rem', fontWeight: '700', color: '#1d3557' }}>{addr.street}</div>
                <div style={{ fontSize: '0.88rem', color: '#64748b' }}>
                  {addr.city}, {addr.state} - {addr.pincode}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr._id)}
                    style={{
                      padding: '0.42rem 0.78rem',
                      background: '#faf8f5',
                      border: '1px solid #1d3557',
                      color: '#1d3557',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: '700',
                    }}
                  >
                    Make Default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr._id)}
                  style={{
                    padding: '0.42rem 0.78rem',
                    background: '#fff1f2',
                    border: '1px solid #fecdd3',
                    color: '#be123c',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.82rem',
                    fontWeight: '700',
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Account Management & Support Footer */}
      <div
        style={{
          background: '#faf8f5',
          borderRadius: '12px',
          padding: '1.15rem 1.25rem',
          border: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveModal('support')}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.42rem 0.8rem', color: '#1d3557', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}
          >
            Contact Support 📞
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('terms')}
            style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.42rem 0.8rem', color: '#1d3557', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}
          >
            Terms &amp; Conditions 📜
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal('delete')}
          style={{
            padding: '0.45rem 0.9rem',
            background: '#e63946',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '0.84rem',
            fontWeight: '700',
            cursor: 'pointer',
          }}
        >
          Delete Account
        </button>
      </div>

      {/* Support Modal */}
      {activeModal === 'support' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(29, 53, 87, 0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '14px', maxWidth: '400px', width: '100%', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1d3557' }}>Contact PizzaCraft Support</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>Need help with an order or account issue?</p>
            <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: '#1d3557', background: '#faf8f5', padding: '0.85rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div><strong>Email:</strong> support@pizzacraft.com</div>
              <div><strong>Phone:</strong> +91 1800-123-4567</div>
              <div><strong>Hours:</strong> 10:00 AM - 11:00 PM IST</div>
            </div>
            <button type="button" onClick={() => setActiveModal(null)} style={{ marginTop: '1rem', width: '100%', padding: '0.55rem', background: '#1d3557', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Terms Modal */}
      {activeModal === 'terms' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(29, 53, 87, 0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '14px', maxWidth: '500px', width: '100%', maxHeight: '80vh', overflowY: 'auto', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1d3557' }}>Terms &amp; Conditions</h3>
            <div style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.55', background: '#faf8f5', padding: '0.85rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <p style={{ marginTop: 0 }}>1. Orders placed via PizzaCraft are subject to availability and kitchen operating hours.</p>
              <p>2. Promo codes must be applied before final payment. Discounts cannot be retroactively applied.</p>
              <p>3. Delivery times are estimates based on traffic and order queue volume.</p>
              <p style={{ marginBottom: 0 }}>4. Cancellations are valid within 2 minutes of placing an order.</p>
            </div>
            <button type="button" onClick={() => setActiveModal(null)} style={{ marginTop: '1rem', width: '100%', padding: '0.55rem', background: '#1d3557', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>
              I Understand
            </button>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {activeModal === 'delete' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(29, 53, 87, 0.45)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '14px', maxWidth: '400px', width: '100%', textAlign: 'center', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#e63946' }}>Delete Your Account?</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem' }}>
              This action is permanent and will remove your saved addresses, account details, and preferences.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button type="button" onClick={() => setActiveModal(null)} style={{ flex: 1, padding: '0.6rem', background: '#faf8f5', color: '#1d3557', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>
                Cancel
              </button>
              <button type="button" onClick={handleDeleteAccount} style={{ flex: 1, padding: '0.6rem', background: '#e63946', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;