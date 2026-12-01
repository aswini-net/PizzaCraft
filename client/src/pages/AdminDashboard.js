import React, { useEffect, useState } from 'react';
import API from '../services/api';

const CATEGORIES = ['all', 'base', 'sauce', 'cheese', 'veggie'];

const AdminDashboard = () => {
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockEdits, setStockEdits] = useState({});
  const [thresholdEdits, setThresholdEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Preset Pizza Menu state
  const [menuItems, setMenuItems] = useState([]);
  const [menuEdits, setMenuEdits] = useState({});
  const [newPizza, setNewPizza] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    isVeg: true,
    isAvailable: true,
  });
  const [creatingPizza, setCreatingPizza] = useState(false);
  const [menuSavingId, setMenuSavingId] = useState(null);

  const fetchInventory = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/inventory');
      const list = Array.isArray(data) ? data : data.items || [];
      setItems(list);

      const nextStock = {};
      const nextThresholds = {};
      list.forEach((item) => {
        nextStock[item._id] = item.stock;
        nextThresholds[item._id] = item.lowStockThreshold ?? 20;
      });
      setStockEdits(nextStock);
      setThresholdEdits(nextThresholds);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const { data } = await API.get('/menu');
      const list = Array.isArray(data) ? data : [];
      setMenuItems(list);

      const nextEdits = {};
      list.forEach((pizza) => {
        nextEdits[pizza._id] = {
          price: pizza.price,
          isAvailable: pizza.isAvailable !== false,
        };
      });
      setMenuEdits(nextEdits);
    } catch (err) {
      console.error('Failed to load menu items:', err);
    }
  };

  useEffect(() => {
    fetchInventory();
    fetchMenuItems();
  }, []);

  const handleUpdateItem = async (id) => {
    setSavingId(id);
    setMessage('');
    setError('');
    try {
      const payload = {
        stock: Number(stockEdits[id]),
        lowStockThreshold: Number(thresholdEdits[id]),
      };
      const { data } = await API.put(`/inventory/${id}`, payload);
      const updated = data.item || data;

      setItems((prev) => prev.map((item) => (item._id === id ? { ...item, ...updated } : item)));
      setMessage(`Updated "${updated.name || 'item'}" successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update inventory item.');
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateMenuItem = async (e) => {
    e.preventDefault();
    setCreatingPizza(true);
    setMessage('');
    setError('');
    try {
      const { data } = await API.post('/menu', {
        ...newPizza,
        price: Number(newPizza.price),
        isVeg: Boolean(newPizza.isVeg),
      });
      setMenuItems((prev) => [data, ...prev]);
      setMenuEdits((prev) => ({
        ...prev,
        [data._id]: { price: data.price, isAvailable: data.isAvailable !== false },
      }));
      setNewPizza({ name: '', description: '', price: '', image: '', isVeg: true, isAvailable: true });
      setMessage(`Added "${data.name}" to the menu.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add menu item.');
    } finally {
      setCreatingPizza(false);
    }
  };

  const handleSaveMenuItem = async (id) => {
    setMenuSavingId(id);
    setMessage('');
    setError('');
    try {
      const edit = menuEdits[id];
      const { data } = await API.put(`/menu/${id}`, {
        price: Number(edit.price),
        isAvailable: Boolean(edit.isAvailable),
      });
      setMenuItems((prev) => prev.map((m) => (m._id === id ? data : m)));
      setMessage(`Updated menu item "${data.name}".`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update menu item.');
    } finally {
      setMenuSavingId(null);
    }
  };

  const handleDeleteMenuItem = async (id, name) => {
    setMessage('');
    setError('');
    try {
      await API.delete(`/menu/${id}`);
      setMenuItems((prev) => prev.filter((m) => m._id !== id));
      setMessage(`Removed "${name}" from the menu.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete menu item.');
    }
  };

  const filteredItems =
    selectedCategory === 'all'
      ? items
      : items.filter((item) => item.category?.toLowerCase() === selectedCategory);

  const lowStockCount = items.filter(
    (item) => Number(item.stock) < Number(item.lowStockThreshold ?? 20)
  ).length;

  return (
    <div style={{ maxWidth: '1060px', margin: '1.75rem auto', padding: '0 1rem' }}>
      {/* Header Card */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          padding: '1.15rem 1.3rem',
          borderRadius: '14px',
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
        }}
      >
        <div>
          <h2 style={{ margin: 0, color: '#1d3557', fontSize: '1.45rem' }}>
            Admin Inventory & Menu Dashboard
          </h2>
          <p style={{ color: '#64748b', margin: '0.3rem 0 0 0', fontSize: '0.9rem' }}>
            Monitor ingredient stock and manage preset pizzas shown on the menu.
          </p>
        </div>

        <div
          style={{
            padding: '0.55rem 1rem',
            borderRadius: '999px',
            background: lowStockCount > 0 ? '#ffe5e7' : '#dcfce7',
            color: lowStockCount > 0 ? '#be123c' : '#15803d',
            border: `1px solid ${lowStockCount > 0 ? '#fecdd3' : '#bbf7d0'}`,
            fontWeight: '700',
            fontSize: '0.88rem',
          }}
        >
          Low Stock Items: {lowStockCount}
        </div>
      </div>

      {message && (
        <div
          style={{
            marginTop: '1rem',
            padding: '0.65rem 1rem',
            borderRadius: '10px',
            background: '#dcfce7',
            color: '#15803d',
            border: '1px solid #bbf7d0',
            fontWeight: '600',
            fontSize: '0.9rem',
          }}
        >
          {message}
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: '1rem',
            padding: '0.65rem 1rem',
            borderRadius: '10px',
            background: '#ffe5e7',
            color: '#be123c',
            border: '1px solid #fecdd3',
            fontWeight: '600',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Category Filter Strip */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          margin: '1.25rem 0',
          padding: '0.7rem 0.85rem',
          borderRadius: '12px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '8px',
                border: `1px solid ${active ? '#1d3557' : '#cbd5e1'}`,
                background: active ? '#1d3557' : '#ffffff',
                color: active ? '#ffffff' : '#1d3557',
                cursor: 'pointer',
                textTransform: 'capitalize',
                fontWeight: active ? '700' : '500',
                fontSize: '0.86rem',
              }}
            >
              {cat}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            fetchInventory();
            fetchMenuItems();
          }}
          style={{
            marginLeft: 'auto',
            padding: '0.45rem 0.9rem',
            borderRadius: '8px',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            color: '#1d3557',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.86rem',
          }}
        >
          Refresh All
        </button>
      </div>

      {/* Inventory Table Card */}
      {loading ? (
        <div
          style={{
            padding: '1.5rem',
            borderRadius: '12px',
            background: '#faf8f5',
            border: '1px solid #e2e8f0',
            color: '#64748b',
          }}
        >
          Loading inventory...
        </div>
      ) : filteredItems.length === 0 ? (
        <div
          style={{
            padding: '2rem',
            borderRadius: '12px',
            background: '#faf8f5',
            border: '1px dashed #cbd5e1',
            color: '#64748b',
            textAlign: 'center',
          }}
        >
          No inventory items found for this filter.
        </div>
      ) : (
        <div
          style={{
            overflowX: 'auto',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#eef2ff', textAlign: 'left', color: '#1d3557', fontSize: '0.86rem' }}>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Item</th>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Category</th>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Price</th>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Stock</th>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Low Stock Alert (&lt;)</th>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Status</th>
                <th style={{ padding: '0.8rem 0.9rem', borderBottom: '1px solid #e2e8f0' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const threshold = Number(thresholdEdits[item._id] ?? item.lowStockThreshold ?? 20);
                const currentStock = Number(stockEdits[item._id] ?? item.stock);
                const isLow = currentStock < threshold;

                return (
                  <tr
                    key={item._id}
                    style={{
                      background: isLow ? '#fff5f5' : '#ffffff',
                      fontSize: '0.9rem',
                    }}
                  >
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9', color: '#1d3557' }}>
                      <strong>{item.name}</strong>
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9', textTransform: 'capitalize', color: '#475569' }}>
                      {item.category}
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9', color: '#1d3557', fontWeight: '600' }}>
                      ₹{item.price}
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9' }}>
                      <input
                        type="number"
                        min="0"
                        value={stockEdits[item._id] ?? ''}
                        onChange={(e) => setStockEdits({ ...stockEdits, [item._id]: e.target.value })}
                        style={{ width: '80px', padding: '0.38rem 0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9' }}>
                      <input
                        type="number"
                        min="0"
                        value={thresholdEdits[item._id] ?? ''}
                        onChange={(e) => setThresholdEdits({ ...thresholdEdits, [item._id]: e.target.value })}
                        style={{ width: '80px', padding: '0.38rem 0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9' }}>
                      <span
                        style={{
                          padding: '0.24rem 0.65rem',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          fontWeight: '700',
                          background: isLow ? '#ffe5e7' : '#dcfce7',
                          color: isLow ? '#be123c' : '#15803d',
                        }}
                      >
                        {isLow ? 'Low Stock' : 'Healthy'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 0.9rem', borderBottom: '1px solid #f1f5f9' }}>
                      <button
                        type="button"
                        onClick={() => handleUpdateItem(item._id)}
                        disabled={savingId === item._id}
                        style={{
                          padding: '0.42rem 0.85rem',
                          background: '#1d3557',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '0.84rem',
                        }}
                      >
                        {savingId === item._id ? 'Saving...' : 'Save'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Preset Pizza Menu Management */}
      <div
        style={{
          marginTop: '2rem',
          padding: 'clamp(1rem, 3vw, 1.4rem)',
          borderRadius: '14px',
          background: '#faf8f5',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 6px rgba(29, 53, 87, 0.04)',
        }}
      >
        <h3 style={{ margin: 0, color: '#1d3557', fontSize: '1.2rem' }}>Preset Pizza Menu Items</h3>
        <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '0.3rem 0 1rem 0' }}>
          Add new pizzas or toggle availability for customers on the Menu page.
        </p>

        <form
          onSubmit={handleCreateMenuItem}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
            gap: '0.65rem',
            padding: '1rem',
            background: '#eef2ff',
            border: '1px solid #dbeafe',
            borderRadius: '12px',
            marginBottom: '1.25rem',
          }}
        >
          <input
            type="text"
            placeholder="Pizza Name"
            required
            value={newPizza.name}
            onChange={(e) => setNewPizza({ ...newPizza, name: e.target.value })}
            style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
          />
          <input
            type="number"
            placeholder="Price (₹)"
            min="1"
            required
            value={newPizza.price}
            onChange={(e) => setNewPizza({ ...newPizza, price: e.target.value })}
            style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
          />
          <select
            value={newPizza.isVeg ? 'veg' : 'non-veg'}
            onChange={(e) => setNewPizza({ ...newPizza, isVeg: e.target.value === 'veg' })}
            style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
          >
            <option value="veg">Veg 🌱</option>
            <option value="non-veg">Non-Veg 🍗</option>
          </select>
          <input
            type="text"
            placeholder="Short description"
            required
            value={newPizza.description}
            onChange={(e) => setNewPizza({ ...newPizza, description: e.target.value })}
            style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
          />
          <input
            type="url"
            placeholder="Image URL (optional)"
            value={newPizza.image}
            onChange={(e) => setNewPizza({ ...newPizza, image: e.target.value })}
            style={{ padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff' }}
          />
          <button
            type="submit"
            disabled={creatingPizza}
            style={{
              padding: '0.52rem 0.95rem',
              background: '#e63946',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '700',
            }}
          >
            {creatingPizza ? 'Adding...' : '+ Add Pizza'}
          </button>
        </form>

        {menuItems.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '0.9rem', margin: 0 }}>
            No database menu items yet—the Menu page is currently showing default preset pizzas. Add one above to manage it live!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {menuItems.map((pizza) => {
              const edit = menuEdits[pizza._id] || { price: pizza.price, isAvailable: pizza.isAvailable !== false };
              return (
                <div
                  key={pizza._id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '0.9rem 1.05rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    background: '#ffffff',
                  }}
                >
                  <div>
                    <strong style={{ color: '#1d3557' }}>{pizza.name}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.15rem' }}>
                      {pizza.description}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <label style={{ fontSize: '0.85rem', color: '#1d3557', fontWeight: '600' }}>
                      ₹{' '}
                      <input
                        type="number"
                        min="1"
                        value={edit.price}
                        onChange={(e) =>
                          setMenuEdits((prev) => ({
                            ...prev,
                            [pizza._id]: { ...edit, price: e.target.value },
                          }))
                        }
                        style={{ width: '78px', padding: '0.38rem 0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff' }}
                      />
                    </label>

                    <label
                      style={{
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        cursor: 'pointer',
                        padding: '0.35rem 0.6rem',
                        borderRadius: '8px',
                        background: edit.isAvailable ? '#dcfce7' : '#f1f5f9',
                        color: edit.isAvailable ? '#15803d' : '#475569',
                        fontWeight: '600',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(edit.isAvailable)}
                        onChange={(e) =>
                          setMenuEdits((prev) => ({
                            ...prev,
                            [pizza._id]: { ...edit, isAvailable: e.target.checked },
                          }))
                        }
                      />
                      Available
                    </label>

                    <button
                      type="button"
                      onClick={() => handleSaveMenuItem(pizza._id)}
                      disabled={menuSavingId === pizza._id}
                      style={{
                        padding: '0.42rem 0.8rem',
                        background: '#1d3557',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '0.84rem',
                      }}
                    >
                      {menuSavingId === pizza._id ? 'Saving...' : 'Save'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteMenuItem(pizza._id, pizza.name)}
                      style={{
                        padding: '0.42rem 0.8rem',
                        background: '#e63946',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '0.84rem',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;