import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const CartDrawer = () => {
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
  } = useContext(CartContext);
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/order-summary', {
      state: {
        orderType: 'cart',
        items: cartItems,
        totalAmount: subtotal,
      },
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setIsCartOpen(false)}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          background: '#fff',
          height: '100vh',
          maxHeight: '100vh',
          padding: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          boxShadow: '-4px 0 16px rgba(0,0,0,0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: '0.75rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Your Pizza Cart</h3>
          <button
            onClick={() => setIsCartOpen(false)}
            style={{ background: 'transparent', border: 'none', fontSize: '1.4rem', cursor: 'pointer', padding: '0.2rem 0.5rem' }}
          >
            ✕
          </button>
        </div>
        <hr style={{ border: '0.5px solid #eee', margin: '0.75rem 0 1rem 0' }} />

        {/* Scrollable Items Container */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.25rem' }}>
          {cartItems.length === 0 ? (
            <p style={{ color: '#666', marginTop: '3rem', textAlign: 'center' }}>
              Your cart is empty. Add a preset or custom pizza to get started!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {cartItems.map((item) => (
                <div
                  key={item.cartKey}
                  style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    background: '#fafafa',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong style={{ fontSize: '0.95rem' }}>{item.name}</strong>
                      {item.type === 'custom' && (
                        <div style={{ fontSize: '0.8rem', color: '#555', marginTop: '0.25rem', lineHeight: '1.3' }}>
                          {item.base?.name} · {item.sauce?.name} · {item.cheese?.name}
                          {item.veggies?.length > 0 && (
                            <div>Veggies: {item.veggies.map((v) => v.name).join(', ')}</div>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.cartKey)}
                      style={{ background: 'transparent', border: 'none', color: '#e63946', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}
                    >
                      Remove
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        onClick={() => updateQuantity(item.cartKey, -1)}
                        style={{ width: '28px', height: '28px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc', background: '#fff' }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: 'bold', minWidth: '18px', textAlign: 'center' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.cartKey, 1)}
                        style={{ width: '28px', height: '28px', cursor: 'pointer', borderRadius: '4px', border: '1px solid #ccc', background: '#fff' }}
                      >
                        +
                      </button>
                    </div>
                    <strong>₹{Number(item.price) * item.quantity}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fixed Bottom Footer (Subtotal & Checkout Button) */}
        {cartItems.length > 0 && (
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginTop: '0.5rem', background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.85rem' }}>
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <button
              onClick={handleCheckout}
              style={{
                width: '100%',
                padding: '0.8rem',
                background: '#e63946',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                fontSize: '1rem',
                cursor: 'pointer',
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;