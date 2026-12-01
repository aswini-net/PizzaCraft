import React, { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { CartContext } from '../context/CartContext';

const COUPONS = {
  FIRST50: { type: 'percent', value: 0.5, maxDiscount: 150, label: '50% OFF (Up to ₹150)' },
  PIZZA20: { type: 'percent', value: 0.2, maxDiscount: 200, label: '20% OFF (Up to ₹200)' },
  FLAT100: { type: 'flat', value: 100, label: 'Flat ₹100 OFF' },
};

const OrderSummary = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);
  const [loading, setLoading] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');

  // Address state
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ street: '', city: '', state: '', pincode: '' });
  const [addrError, setAddrError] = useState('');

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const { data } = await API.get('/users/addresses');
        setAddresses(data);
        const defaultAddr = data.find((a) => a.isDefault) || data[0];
        if (defaultAddr) setSelectedAddressId(defaultAddr._id);
      } catch (err) {
        console.error('Failed to load addresses:', err);
      }
    };
    fetchAddresses();
  }, []);

  if (!state) {
    return (
      <div style={{ maxWidth: '520px', margin: '2.5rem auto', padding: '2rem', textAlign: 'center', background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '14px' }}>
        <h3 style={{ marginTop: 0, color: '#1d3557' }}>No active order details found.</h3>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          style={{ padding: '0.6rem 1.1rem', borderRadius: '8px', border: 'none', background: '#e63946', color: '#ffffff', fontWeight: '700', cursor: 'pointer' }}
        >
          Go to Menu
        </button>
      </div>
    );
  }

  const { orderType, items, pizzaDetails, totalAmount: baseTotal } = state;
  const orderItems = Array.isArray(items) && items.length > 0 ? items : pizzaDetails ? [pizzaDetails] : [];

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    const rule = COUPONS[appliedCoupon];
    if (!rule) return 0;

    if (rule.type === 'flat') return Math.min(rule.value, baseTotal);
    if (rule.type === 'percent') return Math.min(baseTotal * rule.value, rule.maxDiscount);
    return 0;
  };

  const discount = calculateDiscount();
  const finalPayable = Math.max(0, baseTotal - discount);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddrError('');
    try {
      const { data } = await API.post('/users/addresses', newAddr);
      setAddresses(data);
      const added = data[data.length - 1];
      if (added) setSelectedAddressId(added._id);
      setNewAddr({ street: '', city: '', state: '', pincode: '' });
      setShowAddForm(false);
    } catch (err) {
      setAddrError(err.response?.data?.message || 'Could not save address.');
    }
  };

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCoupon(code);
    } else {
      setCouponError('Invalid coupon code. Try FIRST50, PIZZA20, or FLAT100.');
    }
  };

  const finishOrder = (systemOrderId) => {
    if (orderType === 'cart') {
      clearCart();
    }
    navigate(`/order-status/${systemOrderId}`);
  };

  const handlePayment = async () => {
    if (!selectedAddressId) {
      return alert('Please select or add a delivery address before paying.');
    }

    setLoading(true);

    try {
      const selectedAddrObj = addresses.find((a) => a._id === selectedAddressId);
      const orderPayload = {
        orderType,
        totalAmount: finalPayable,
        items: orderItems,
        couponApplied: appliedCoupon || null,
        deliveryAddress: selectedAddrObj,
      };

      const { data } = await API.post('/orders/create-razorpay-order', orderPayload);

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_dummy_key',
        amount: data.amount,
        currency: 'INR',
        name: 'PizzaCraft App',
        description: 'Pizza Order Payment',
        order_id: data.razorpayOrderId,
        handler: async (response) => {
          try {
            const verifyRes = await API.post('/orders/verify-payment', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              systemOrderId: data.systemOrderId,
            });

            if (verifyRes.data.success) {
              finishOrder(data.systemOrderId);
            }
          } catch (err) {
            alert('Payment verification failed!');
          }
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
        },
        theme: {
          color: '#e63946',
        },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        const simulateRes = await API.post('/orders/simulate-test-payment', {
          systemOrderId: data.systemOrderId,
        });
        finishOrder(simulateRes.data.systemOrderId);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initialize payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '1.75rem auto', padding: '0 1rem' }}>
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: 'clamp(1rem, 3vw, 1.75rem)',
          boxShadow: '0 2px 8px rgba(29, 53, 87, 0.05)',
        }}
      >
        <h2 style={{ margin: '0 0 1rem 0', color: '#1d3557', fontSize: '1.45rem' }}>Order Summary</h2>

        {/* Items Section */}
        <div style={{ background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.85rem 1rem' }}>
          {orderItems.map((item, idx) => {
            const qty = item.quantity || 1;
            return (
              <div
                key={item.cartKey || idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: '0.6rem 0',
                  borderBottom: idx < orderItems.length - 1 ? '1px solid #e2e8f0' : 'none',
                }}
              >
                <div>
                  <strong style={{ color: '#1d3557' }}>{item.name} (x{qty})</strong>
                  {item.type === 'custom' && (
                    <div style={{ fontSize: '0.84rem', color: '#475569', marginTop: '0.2rem' }}>
                      Base: {item.base?.name} · Sauce: {item.sauce?.name} · Cheese: {item.cheese?.name}
                      {item.veggies?.length > 0 && (
                        <div>Veggies: {item.veggies.map((v) => v.name).join(', ')}</div>
                      )}
                    </div>
                  )}
                </div>
                <strong style={{ color: '#1d3557' }}>₹{Number(item.price || 0) * qty}</strong>
              </div>
            );
          })}
        </div>

        {/* Delivery Address Section */}
        <div style={{ marginTop: '1.15rem', padding: '1rem 1.1rem', background: '#eef2ff', border: '1px solid #dbeafe', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <h4 style={{ margin: 0, color: '#1d3557' }}>Delivery Address</h4>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.35rem 0.7rem', color: '#1d3557', cursor: 'pointer', fontWeight: '700', fontSize: '0.82rem' }}
            >
              {showAddForm ? 'Cancel' : '+ Add New Address'}
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddAddress} style={{ marginTop: '0.8rem', display: 'grid', gap: '0.55rem' }}>
              <input
                type="text"
                placeholder="Street / House No."
                required
                value={newAddr.street}
                onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="City"
                  required
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  style={{ flex: '1 1 130px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                />
                <input
                  type="text"
                  placeholder="State"
                  required
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  style={{ flex: '1 1 130px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  required
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  style={{ flex: '0 1 110px', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                />
              </div>
              {addrError && <p style={{ color: '#be123c', fontSize: '0.85rem', margin: 0 }}>{addrError}</p>}
              <button
                type="submit"
                style={{ padding: '0.55rem', background: '#1d3557', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
              >
                Save Address
              </button>
            </form>
          )}

          {!showAddForm && addresses.length > 0 && (
            <div style={{ marginTop: '0.75rem', display: 'grid', gap: '0.5rem' }}>
              {addresses.map((addr) => {
                const isSelected = selectedAddressId === addr._id;
                return (
                  <label
                    key={addr._id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.55rem',
                      padding: '0.7rem 0.8rem',
                      border: isSelected ? '2px solid #e63946' : '1px solid #e2e8f0',
                      borderRadius: '10px',
                      background: isSelected ? '#fff1f2' : '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={isSelected}
                      onChange={() => setSelectedAddressId(addr._id)}
                      style={{ marginTop: '0.2rem' }}
                    />
                    <div style={{ fontSize: '0.9rem', color: '#1d3557' }}>
                      <strong>{addr.street}</strong>
                      <div style={{ color: '#475569' }}>{addr.city}, {addr.state} - {addr.pincode}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {!showAddForm && addresses.length === 0 && (
            <p style={{ color: '#475569', fontSize: '0.85rem', margin: '0.55rem 0 0 0' }}>
              No saved addresses. Click above to add one!
            </p>
          )}
        </div>

        {/* Coupon Section */}
        <div style={{ marginTop: '1rem', padding: '1rem 1.1rem', background: '#faf8f5', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
          <h4 style={{ margin: 0, color: '#1d3557' }}>Apply Promo Coupon</h4>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="e.g. FIRST50, PIZZA20"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              style={{ flex: '1 1 180px', padding: '0.5rem 0.7rem', textTransform: 'uppercase', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              style={{ padding: '0.5rem 1rem', background: '#1d3557', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
            >
              Apply
            </button>
          </div>
          {couponError && <p style={{ color: '#be123c', fontSize: '0.85rem', margin: '0.45rem 0 0 0' }}>{couponError}</p>}
          {appliedCoupon && (
            <p style={{ color: '#15803d', background: '#dcfce7', padding: '0.35rem 0.65rem', borderRadius: '8px', fontSize: '0.84rem', margin: '0.55rem 0 0 0', fontWeight: '600' }}>
              Coupon <strong>{appliedCoupon}</strong> applied! ({COUPONS[appliedCoupon].label})
            </p>
          )}
        </div>

        <hr style={{ margin: '1.35rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem', color: '#475569' }}>
          <span>Subtotal:</span>
          <span>₹{baseTotal}</span>
        </div>

        {discount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d', fontWeight: '600', marginBottom: '0.45rem' }}>
            <span>Discount:</span>
            <span>-₹{discount}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.28rem', fontWeight: '700', color: '#1d3557', marginTop: '0.35rem' }}>
          <span>Total Payable:</span>
          <span>₹{finalPayable}</span>
        </div>

        <button
          type="button"
          onClick={handlePayment}
          disabled={loading}
          style={{
            width: '100%',
            marginTop: '1.35rem',
            padding: '0.85rem',
            background: '#e63946',
            color: '#ffffff',
            fontSize: '1rem',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '700',
          }}
        >
          {loading ? 'Processing...' : `Pay ₹${finalPayable} via Razorpay`}
        </button>
      </div>
    </div>
  );
};

export default OrderSummary;