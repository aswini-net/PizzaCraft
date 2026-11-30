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
    <div style={{ maxWidth: '850px', margin: '2rem auto', padding: '0 1rem' }}>
      {/* User Header Profile Card */}
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '1.5rem 2rem',
          border: '1px solid #fae8e0',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: '#1d3557',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            {!isEditingName ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ margin: 0, color: '#1d3557' }}>{user?.name || 'Customer Profile'}</h2>
                <button
                  onClick={() => setIsEditingName(true)}
                  style={{ background: 'none', border: 'none', color: '#e63946', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}
                >
                  Edit
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdateName} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  style={{ padding: '0.35rem', borderRadius: '4px', border: '1px solid #ccc' }}
                  required
                />
                <button type="submit" style={{ padding: '0.35rem 0.6rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Save
                </button>
                <button type="button" onClick={() => setIsEditingName(false)} style={{ padding: '0.35rem 0.6rem', background: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Cancel
                </button>
              </form>
            )}
            <p style={{ margin: '0.2rem 0 0 0', color: '#64748b', fontSize: '0.95rem' }}>{user?.email}</p>
          </div>
        </div>

        <button
          onClick={() => setShowPasswordForm(!showPasswordForm)}
          style={{
            padding: '0.5rem 0.9rem',
            background: '#1d3557',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.88rem',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          {showPasswordForm ? 'Close Password Form' : 'Change Password'}
        </button>
      </div>

      {message && <p style={{ color: 'seagreen', fontWeight: 'bold' }}>{message}</p>}
      {error && <p style={{ color: 'crimson', fontWeight: 'bold' }}>{error}</p>}
      {pwdMessage && <p style={{ color: 'seagreen', fontWeight: 'bold' }}>{pwdMessage}</p>}
      {pwdError && <p style={{ color: 'crimson', fontWeight: 'bold' }}>{pwdError}</p>}

      {/* Change Password Form */}
      {showPasswordForm && (
        <form
          onSubmit={handleChangePassword}
          style={{
            background: '#fff',
            padding: '1.25rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            marginBottom: '1.5rem',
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
              style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <input
              type="password"
              placeholder="New Password (min 6 chars)"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
          <button
            type="submit"
            style={{
              padding: '0.55rem',
              background: '#e63946',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer',
              width: '160px',
            }}
          >
            Update Password
          </button>
        </form>
      )}

      {/* Quick Stats & Order Dashboard Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Total Orders Placed</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#1d3557', marginTop: '0.2rem' }}>
            {stats.totalOrders}
          </div>
          <button
            onClick={() => navigate('/my-orders')}
            style={{ background: 'none', border: 'none', color: '#e63946', padding: 0, marginTop: '0.4rem', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer' }}
          >
            View Order History →
          </button>
        </div>

        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Active / Live Orders</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#0284c7', marginTop: '0.2rem' }}>
            {stats.activeOrdersCount}
          </div>
          {stats.latestActiveOrder ? (
            <button
              onClick={() => navigate(`/order-status/${stats.latestActiveOrder._id}`)}
              style={{ background: 'none', border: 'none', color: '#0284c7', padding: 0, marginTop: '0.4rem', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer' }}
            >
              Track Order Live →
            </button>
          ) : (
            <span style={{ fontSize: '0.82rem', color: '#64748b', display: 'block', marginTop: '0.4rem' }}>No order currently out for delivery.</span>
          )}
        </div>

        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Saved Addresses</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#2a9d8f', marginTop: '0.2rem' }}>
            {addresses.length}
          </div>
          <span style={{ fontSize: '0.82rem', color: '#64748b', display: 'block', marginTop: '0.4rem' }}>
            Default: {addresses.find((a) => a.isDefault)?.tag || 'None set'}
          </span>
        </div>
      </div>

      {/* Saved Favorite Pizzas */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ margin: '0 0 0.75rem 0', color: '#1d3557' }}>Saved Favorite Pizzas ❤️</h3>
        {favorites.length === 0 ? (
          <p style={{ color: '#666', background: '#fff', padding: '1rem', borderRadius: '8px', border: '1px solid #eee', fontSize: '0.9rem' }}>
            No favorite pizzas saved yet. Click ❤️ on any menu item or custom pizza to save it here for 1-click ordering!
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.85rem' }}>
            {favorites.map((fav) => (
              <div
                key={fav._id}
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <strong style={{ color: '#1d3557' }}>{fav.name}</strong>
                    <strong style={{ color: '#e63946' }}>₹{fav.price}</strong>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0.3rem 0 0.75rem 0' }}>
                    {fav.description || `${fav.type === 'custom' ? 'Custom pizza creation' : 'Preset favorite'}`}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => handleAddFavToCart(fav)}
                    style={{ flex: 1, padding: '0.4rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', fontSize: '0.82rem', cursor: 'pointer' }}
                  >
                    + Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(fav._id)}
                    style={{ padding: '0.4rem 0.6rem', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '4px', fontSize: '0.82rem', cursor: 'pointer' }}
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
        <h3 style={{ margin: '0 0 0.75rem 0', color: '#1d3557' }}>Available Promo Offers</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
          {AVAILABLE_COUPONS.map((coupon) => (
            <div
              key={coupon.code}
              style={{
                background: '#fff',
                border: '1px dashed #e63946',
                borderRadius: '8px',
                padding: '0.85rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <strong style={{ color: '#e63946', fontSize: '1rem' }}>{coupon.code}</strong>
                <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: '#1d3557', marginTop: '0.15rem' }}>{coupon.discount}</div>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{coupon.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCode(coupon.code)}
                style={{
                  padding: '0.35rem 0.65rem',
                  background: copiedCode === coupon.code ? '#dcfce7' : '#f8fafc',
                  color: copiedCode === coupon.code ? '#15803d' : '#1d3557',
                  border: '1px solid #cbd5e1',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  fontWeight: 'bold',
                }}
              >
                {copiedCode === coupon.code ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Delivery Addresses Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ margin: 0, color: '#1d3557' }}>Saved Delivery Addresses</h3>
          <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
            Manage your home, office, and default delivery locations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '0.55rem 1rem',
            background: '#e63946',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: 'pointer',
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
            background: '#f8fafc',
            padding: '1.25rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            marginBottom: '1.5rem',
            display: 'grid',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="Address Tag (e.g. Home, Office)"
              value={newAddr.tag}
              onChange={(e) => setNewAddr({ ...newAddr, tag: e.target.value })}
              style={{ width: '160px', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <input
              type="text"
              placeholder="Street / House No."
              required
              value={newAddr.street}
              onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
              style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="City"
              required
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <input
              type="text"
              placeholder="State"
              required
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
              style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <input
              type="text"
              placeholder="Pincode"
              required
              value={newAddr.pincode}
              onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
              style={{ width: '110px', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>

          <label style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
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
              padding: '0.65rem',
              background: '#1d3557',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Save Address
          </button>
        </form>
      )}

      {/* Address List */}
      {loading ? (
        <p style={{ color: '#666' }}>Loading addresses...</p>
      ) : addresses.length === 0 ? (
        <p style={{ color: '#666', background: '#fff', padding: '1.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #eee' }}>
          No saved addresses yet. Click "+ Add Address" above to save your first location!
        </p>
      ) : (
        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
          {addresses.map((addr) => (
            <div
              key={addr._id}
              style={{
                background: '#fff',
                border: addr.isDefault ? '2px solid #2a9d8f' : '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1.1rem 1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    style={{
                      background: '#1d3557',
                      color: '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 'bold',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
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
                        fontWeight: 'bold',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                      }}
                    >
                      Default Address
                    </span>
                  )}
                </div>
                <div style={{ marginTop: '0.4rem', fontWeight: 'bold', color: '#334155' }}>{addr.street}</div>
                <div style={{ fontSize: '0.88rem', color: '#64748b' }}>
                  {addr.city}, {addr.state} - {addr.pincode}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr._id)}
                    style={{
                      padding: '0.4rem 0.75rem',
                      background: '#fff',
                      border: '1px solid #2a9d8f',
                      color: '#2a9d8f',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                    }}
                  >
                    Make Default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr._id)}
                  style={{
                    padding: '0.4rem 0.75rem',
                    background: '#fee2e2',
                    border: 'none',
                    color: '#b91c1c',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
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
          background: '#fff',
          borderRadius: '8px',
          padding: '1.25rem',
          border: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={() => setActiveModal('support')}
            style={{ background: 'none', border: 'none', color: '#1d3557', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem' }}
          >
            Contact Support 📞
          </button>
          <button
            onClick={() => setActiveModal('terms')}
            style={{ background: 'none', border: 'none', color: '#1d3557', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9rem' }}
          >
            Terms & Conditions 📜
          </button>
        </div>

        <button
          onClick={() => setActiveModal('delete')}
          style={{
            padding: '0.45rem 0.85rem',
            background: '#fee2e2',
            color: '#b91c1c',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.85rem',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          Delete Account
        </button>
      </div>

      {/* Support Modal */}
      {activeModal === 'support' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', maxWidth: '400px', width: '90%' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1d3557' }}>Contact PizzaCraft Support</h3>
            <p style={{ color: '#555', fontSize: '0.9rem' }}>Need help with an order or account issue?</p>
            <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: '#333', background: '#f8fafc', padding: '0.85rem', borderRadius: '6px' }}>
              <div><strong>Email:</strong> support@pizzacraft.com</div>
              <div><strong>Phone:</strong> +91 1800-123-4567</div>
              <div><strong>Hours:</strong> 10:00 AM - 11:00 PM IST</div>
            </div>
            <button onClick={() => setActiveModal(null)} style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#1d3557', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Terms Modal */}
      {activeModal === 'terms' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', maxWidth: '500px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#1d3557' }}>Terms & Conditions</h3>
            <div style={{ fontSize: '0.85rem', color: '#555', lineHeight: '1.5' }}>
              <p>1. Orders placed via PizzaCraft are subject to availability and kitchen operating hours.</p>
              <p>2. Promo codes must be applied before final payment. Discounts cannot be retroactively applied.</p>
              <p>3. Delivery times are estimates based on traffic and order queue volume.</p>
              <p>4. Cancellations are valid within 2 minutes of placing an order.</p>
            </div>
            <button onClick={() => setActiveModal(null)} style={{ marginTop: '1rem', width: '100%', padding: '0.5rem', background: '#1d3557', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
              I Understand
            </button>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {activeModal === 'delete' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#b91c1c' }}>Delete Your Account?</h3>
            <p style={{ color: '#555', fontSize: '0.9rem' }}>
              This action is permanent and will remove your saved addresses, account details, and preferences.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
              <button onClick={() => setActiveModal(null)} style={{ flex: 1, padding: '0.6rem', background: '#eee', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancel
              </button>
              <button onClick={handleDeleteAccount} style={{ flex: 1, padding: '0.6rem', background: '#b91c1c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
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