import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const BASES = [
  { id: 'b1', name: 'Thin Crust', price: 150 },
  { id: 'b2', name: 'Thick Crust', price: 180 },
  { id: 'b3', name: 'Cheese Burst', price: 250 },
  { id: 'b4', name: 'Wheat Crust', price: 160 },
  { id: 'b5', name: 'Gluten-Free', price: 220 },
];

const SAUCES = [
  { id: 's1', name: 'Classic Marinara', price: 30 },
  { id: 's2', name: 'Spicy Garlic', price: 40 },
  { id: 's3', name: 'BBQ Sauce', price: 50 },
  { id: 's4', name: 'Pesto', price: 60 },
  { id: 's5', name: 'Creamy Alfredo', price: 50 },
];

const CHEESES = [
  { id: 'c1', name: 'Mozzarella', price: 60 },
  { id: 'c2', name: 'Cheddar', price: 70 },
  { id: 'c3', name: 'Parmesan', price: 80 },
  { id: 'c4', name: 'Vegan Cheese', price: 90 },
];

const VEGGIES = [
  { id: 'v1', name: 'Onions', price: 20 },
  { id: 'v2', name: 'Capsicum', price: 25 },
  { id: 'v3', name: 'Mushrooms', price: 35 },
  { id: 'v4', name: 'Olives', price: 40 },
  { id: 'v5', name: 'Jalapenos', price: 30 },
  { id: 'v6', name: 'Sweet Corn', price: 25 },
];

const STEP_LABELS = ['Base', 'Sauce', 'Cheese', 'Veggies'];

const CustomPizza = () => {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState(1);
  const [pizza, setPizza] = useState({
    base: null,
    sauce: null,
    cheese: null,
    veggies: [],
  });

  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const toggleVeggie = (veggie) => {
    const exists = pizza.veggies.some((v) => v.id === veggie.id);
    if (exists) {
      setPizza({
        ...pizza,
        veggies: pizza.veggies.filter((v) => v.id !== veggie.id),
      });
    } else {
      setPizza({ ...pizza, veggies: [...pizza.veggies, veggie] });
    }
  };

  const calculateUnitTotal = () => {
    let total = 0;
    if (pizza.base) total += pizza.base.price;
    if (pizza.sauce) total += pizza.sauce.price;
    if (pizza.cheese) total += pizza.cheese.price;
    pizza.veggies.forEach((v) => (total += v.price));
    return total;
  };

  const unitTotal = calculateUnitTotal();
  const totalAmount = unitTotal * qty;

  const handleAddToCart = () => {
    addToCart(
      {
        id: `custom-${Date.now()}`,
        name: `Custom Pizza (${pizza.base?.name || 'Custom'})`,
        price: unitTotal,
        type: 'custom',
        base: pizza.base,
        sauce: pizza.sauce,
        cheese: pizza.cheese,
        veggies: pizza.veggies,
        quantity: qty,
      },
      true
    );
  };

  const handleDirectCheckout = () => {
    navigate('/order-summary', {
      state: {
        orderType: 'custom',
        items: [
          {
            name: `Custom Pizza (${pizza.base?.name || 'Custom'})`,
            price: unitTotal,
            type: 'custom',
            base: pizza.base,
            sauce: pizza.sauce,
            cheese: pizza.cheese,
            veggies: pizza.veggies,
            quantity: qty,
          },
        ],
        pizzaDetails: { ...pizza, quantity: qty, price: unitTotal },
        totalAmount,
      },
    });
  };

  return (
    <div style={{ maxWidth: '720px', margin: '1.75rem auto', padding: '0 1rem' }}>
      <div
        style={{
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: 'clamp(1rem, 3vw, 1.75rem)',
          boxShadow: '0 2px 8px rgba(29, 53, 87, 0.05)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, color: '#1d3557', fontSize: '1.45rem' }}>Custom Pizza Builder</h2>
            <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.88rem' }}>
              Step {step} of 4 · Craft your crust, sauce, cheese, and toppings
            </p>
          </div>
          <span
            style={{
              padding: '0.28rem 0.7rem',
              borderRadius: '999px',
              background: '#eef2ff',
              color: '#1d3557',
              fontSize: '0.8rem',
              fontWeight: '700',
            }}
          >
            {STEP_LABELS[step - 1]}
          </span>
        </div>

        {/* Step Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '0.45rem', marginBottom: '1.35rem' }}>
          {STEP_LABELS.map((label, index) => {
            const stepNum = index + 1;
            const active = step === stepNum;
            const completed = step > stepNum;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(stepNum)}
                style={{
                  padding: '0.45rem 0.65rem',
                  borderRadius: '8px',
                  border: `1px solid ${active ? '#1d3557' : completed ? '#bbf7d0' : '#e2e8f0'}`,
                  background: active ? '#1d3557' : completed ? '#dcfce7' : '#ffffff',
                  color: active ? '#ffffff' : completed ? '#15803d' : '#475569',
                  fontSize: '0.82rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                {stepNum}. {label}
              </button>
            );
          })}
        </div>

        {step === 1 && (
          <div>
            <h4 style={{ margin: '0 0 0.75rem 0', color: '#1d3557' }}>Step 1: Choose Your Base</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
              {BASES.map((b) => {
                const selected = pizza.base?.id === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setPizza({ ...pizza, base: b })}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.85rem 1rem',
                      background: selected ? '#fff1f2' : '#ffffff',
                      border: selected ? '2px solid #e63946' : '1px solid #e2e8f0',
                      borderRadius: '10px',
                      color: '#1d3557',
                      cursor: 'pointer',
                    }}
                  >
                    <strong>{b.name}</strong>
                    <span style={{ fontWeight: '700', color: selected ? '#e63946' : '#334155' }}>₹{b.price}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h4 style={{ margin: '0 0 0.75rem 0', color: '#1d3557' }}>Step 2: Choose Your Sauce</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
              {SAUCES.map((s) => {
                const selected = pizza.sauce?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setPizza({ ...pizza, sauce: s })}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.85rem 1rem',
                      background: selected ? '#fff1f2' : '#ffffff',
                      border: selected ? '2px solid #e63946' : '1px solid #e2e8f0',
                      borderRadius: '10px',
                      color: '#1d3557',
                      cursor: 'pointer',
                    }}
                  >
                    <strong>{s.name}</strong>
                    <span style={{ fontWeight: '700', color: selected ? '#e63946' : '#334155' }}>₹{s.price}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h4 style={{ margin: '0 0 0.75rem 0', color: '#1d3557' }}>Step 3: Choose Your Cheese</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
              {CHEESES.map((c) => {
                const selected = pizza.cheese?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPizza({ ...pizza, cheese: c })}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.85rem 1rem',
                      background: selected ? '#fff1f2' : '#ffffff',
                      border: selected ? '2px solid #e63946' : '1px solid #e2e8f0',
                      borderRadius: '10px',
                      color: '#1d3557',
                      cursor: 'pointer',
                    }}
                  >
                    <strong>{c.name}</strong>
                    <span style={{ fontWeight: '700', color: selected ? '#e63946' : '#334155' }}>₹{c.price}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h4 style={{ margin: '0 0 0.75rem 0', color: '#1d3557' }}>Step 4: Choose Vegetables (Multiple allowed)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.6rem' }}>
              {VEGGIES.map((v) => {
                const isSelected = pizza.veggies.some((item) => item.id === v.id);
                return (
                  <label
                    key={v.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      padding: '0.7rem 0.85rem',
                      border: isSelected ? '2px solid #e63946' : '1px solid #e2e8f0',
                      background: isSelected ? '#fff1f2' : '#ffffff',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      color: '#1d3557',
                      fontSize: '0.9rem',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input type="checkbox" checked={isSelected} onChange={() => toggleVeggie(v)} />
                      <strong>{v.name}</strong>
                    </span>
                    <span style={{ color: '#475569', fontWeight: '600' }}>+₹{v.price}</span>
                  </label>
                );
              })}
            </div>

            <div
              style={{
                marginTop: '1.15rem',
                padding: '0.85rem 1rem',
                background: '#eef2ff',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontWeight: '600', color: '#1d3557' }}>Select Quantity:</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1d3557', fontWeight: '700', cursor: 'pointer' }}
                >
                  -
                </button>
                <span style={{ fontWeight: '700', minWidth: '24px', textAlign: 'center', color: '#1d3557' }}>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1d3557', fontWeight: '700', cursor: 'pointer' }}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        )}

        <hr style={{ margin: '1.4rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Unit Price: ₹{unitTotal} × {qty}</div>
            <h3 style={{ margin: '0.1rem 0 0 0', color: '#1d3557', fontSize: '1.25rem' }}>Total: ₹{totalAmount}</h3>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                style={{
                  padding: '0.6rem 1.1rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#1d3557',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Back
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                disabled={(step === 1 && !pizza.base) || (step === 2 && !pizza.sauce) || (step === 3 && !pizza.cheese)}
                onClick={() => setStep(step + 1)}
                style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#1d3557',
                  color: '#ffffff',
                  fontWeight: '700',
                  cursor: 'pointer',
                  opacity: ((step === 1 && !pizza.base) || (step === 2 && !pizza.sauce) || (step === 3 && !pizza.cheese)) ? 0.5 : 1,
                }}
              >
                Next
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  style={{
                    padding: '0.6rem 1.05rem',
                    borderRadius: '8px',
                    border: '1px solid #1d3557',
                    background: '#ffffff',
                    color: '#1d3557',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleDirectCheckout}
                  style={{
                    padding: '0.6rem 1.15rem',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#e63946',
                    color: '#ffffff',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Buy Now
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomPizza;