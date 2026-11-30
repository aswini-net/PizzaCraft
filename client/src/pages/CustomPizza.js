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
    <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '1.5rem', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>Custom Pizza Builder</h2>
      <p style={{ color: '#666' }}>Step {step} of 4</p>

      {step === 1 && (
        <div>
          <h4>Step 1: Choose Your Base</h4>
          {BASES.map((b) => (
            <button
              key={b.id}
              onClick={() => setPizza({ ...pizza, base: b })}
              style={{ display: 'block', width: '100%', textAlign: 'left', padding: '0.8rem', margin: '0.5rem 0', background: pizza.base?.id === b.id ? '#e0e1dd' : '#fff', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
            >
              <strong>{b.name}</strong> — ₹{b.price}
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div>
          <h4>Step 2: Choose Your Sauce</h4>
          {SAUCES.map((s) => (
            <button
              key={s.id}
              onClick={() => setPizza({ ...pizza, sauce: s })}
              style={{ display: 'block', width: '100%', textAlign: 'left', padding: '0.8rem', margin: '0.5rem 0', background: pizza.sauce?.id === s.id ? '#e0e1dd' : '#fff', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
            >
              <strong>{s.name}</strong> — ₹{s.price}
            </button>
          ))}
        </div>
      )}

      {step === 3 && (
        <div>
          <h4>Step 3: Choose Your Cheese</h4>
          {CHEESES.map((c) => (
            <button
              key={c.id}
              onClick={() => setPizza({ ...pizza, cheese: c })}
              style={{ display: 'block', width: '100%', textAlign: 'left', padding: '0.8rem', margin: '0.5rem 0', background: pizza.cheese?.id === c.id ? '#e0e1dd' : '#fff', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' }}
            >
              <strong>{c.name}</strong> — ₹{c.price}
            </button>
          ))}
        </div>
      )}

      {step === 4 && (
        <div>
          <h4>Step 4: Choose Vegetables (Multiple allowed)</h4>
          {VEGGIES.map((v) => {
            const isSelected = pizza.veggies.some((item) => item.id === v.id);
            return (
              <label key={v.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', border: '1px solid #eee', marginBottom: '0.5rem', borderRadius: '4px', cursor: 'pointer' }}>
                <input type="checkbox" checked={isSelected} onChange={() => toggleVeggie(v)} />
                {v.name} (+₹{v.price})
              </label>
            );
          })}

          <div style={{ marginTop: '1.25rem', padding: '0.75rem', background: '#f8f9fa', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Select Quantity:</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} style={{ width: '30px', height: '30px', cursor: 'pointer' }}>
                -
              </button>
              <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} style={{ width: '30px', height: '30px', cursor: 'pointer' }}>
                +
              </button>
            </div>
          </div>
        </div>
      )}

      <hr style={{ margin: '1.5rem 0' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h3>Total: ₹{totalAmount}</h3>
        <div>
          {step > 1 && (
            <button onClick={() => setStep(step - 1)} style={{ padding: '0.6rem 1.2rem', marginRight: '0.5rem', cursor: 'pointer' }}>
              Back
            </button>
          )}
          {step < 4 ? (
            <button
              disabled={(step === 1 && !pizza.base) || (step === 2 && !pizza.sauce) || (step === 3 && !pizza.cheese)}
              onClick={() => setStep(step + 1)}
              style={{ padding: '0.6rem 1.2rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Next
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={handleAddToCart}
                style={{ padding: '0.6rem 1rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Add to Cart
              </button>
              <button
                onClick={handleDirectCheckout}
                style={{ padding: '0.6rem 1rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Buy Now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomPizza;