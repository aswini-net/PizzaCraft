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
        background: 'rgba(29, 53, 87, 0.35)',
        backdropFilter: 'blur(2px)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setIsCartOpen(false)}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#faf8f5',
          height: '100vh',
          maxHeight: '100vh',
          padding: 'clamp(1rem, 3vw, 1.35rem)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          borderLeft: '1px solid #e2e8f0',
          boxShadow: '-6px 0 20px rgba(29, 53, 87, 0.14)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 0.95rem',
            borderRadius: '12px',
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1d3557' }}>Your Pizza Cart</h3>
            <span
              style={{
                background: '#eef2ff',
                color: '#1d3557',
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '0.15rem 0.5rem',
                borderRadius: '999px',
              }}
            >
              {cartItems.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            style={{
              background: '#fff1f2',
              color: '#e63946',
              border: '1px solid #fecdd3',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '700',
              cursor: 'pointer',
              padding: '0.28rem 0.55rem',
            }}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Items Container */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.2rem' }}>
          {cartItems.length === 0 ? (
            <div
              style={{
                marginTop: '2rem',
                padding: '1.75rem 1.25rem',
                textAlign: 'center',
                background: '#ffffff',
                border: '1px dashed #cbd5e1',
                borderRadius: '12px',
              }}
            >
              <p style={{ color: '#475569', margin: 0, fontSize: '0.92rem' }}>
                Your cart is empty. Add a preset or custom pizza to get started!
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {cartItems.map((item) => (
                <div
                  key={item.cartKey}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '0.9rem 1rem',
                    background: '#ffffff',
                    boxShadow: '0 1px 4px rgba(29, 53, 87, 0.04)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '0.6rem',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.96rem', color: '#1d3557' }}>{item.name}</strong>
                      {item.type === 'custom' && (
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: '#475569',
                            marginTop: '0.35rem',
                            lineHeight: '1.35',
                            background: '#faf8f5',
                            padding: '0.4rem 0.55rem',
                            borderRadius: '8px',
                            border: '1px solid #f1f5f9',
                          }}
                        >
                          {item.base?.name} · {item.sauce?.name} · {item.cheese?.name}
                          {item.veggies?.length > 0 && (
                            <div>Veggies: {item.veggies.map((v) => v.name).join(', ')}</div>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      style={{
                        background: '#fff1f2',
                        border: '1px solid #fecdd3',
                        borderRadius: '6px',
                        color: '#e63946',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        padding: '0.25rem 0.5rem',
                      }}
                    >
                      Remove
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: '0.8rem',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, -1)}
                        style={{
                          width: '30px',
                          height: '30px',
                          cursor: 'pointer',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#faf8f5',
                          color: '#1d3557',
                          fontWeight: '700',
                        }}
                      >
                        -
                      </button>
                      <span
                        style={{
                          fontWeight: '700',
                          minWidth: '22px',
                          textAlign: 'center',
                          color: '#1d3557',
                          fontSize: '0.9rem',
                        }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, 1)}
                        style={{
                          width: '30px',
                          height: '30px',
                          cursor: 'pointer',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#faf8f5',
                          color: '#1d3557',
                          fontWeight: '700',
                        }}
                      >
                        +
                      </button>
                    </div>
                    <strong style={{ color: '#1d3557', fontSize: '0.98rem' }}>
                      ₹{Number(item.price) * item.quantity}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fixed Bottom Footer (Subtotal & Checkout Button) */}
        {cartItems.length > 0 && (
          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '0.95rem 1rem',
              marginTop: '0.85rem',
              background: '#ffffff',
              boxShadow: '0 -2px 8px rgba(29, 53, 87, 0.04)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '1.08rem',
                fontWeight: '700',
                color: '#1d3557',
                marginBottom: '0.8rem',
              }}
            >
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              style={{
                width: '100%',
                padding: '0.82rem',
                background: '#e63946',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.98rem',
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