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
      setNewPizza({ name: '', description: '', price: '', image: '', isAvailable: true });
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
    <div style={{ maxWidth: '1050px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Admin Inventory & Menu Dashboard</h2>
          <p style={{ color: '#666', margin: '0.25rem 0 0 0' }}>
            Monitor ingredient stock and manage preset pizzas shown on the menu.
          </p>
        </div>
        <div style={{ padding: '0.6rem 1rem', borderRadius: '6px', background: lowStockCount > 0 ? '#fee2e2' : '#dcfce7', color: lowStockCount > 0 ? '#991b1b' : '#166534', fontWeight: 'bold' }}>
          Low Stock Items: {lowStockCount}
        </div>
      </div>

      {message && <p style={{ color: 'seagreen', marginTop: '1rem' }}>{message}</p>}
      {error && <p style={{ color: 'crimson', marginTop: '1rem' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '0.5rem', margin: '1.5rem 0', flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '4px',
              border: '1px solid #ccc',
              background: selectedCategory === cat ? '#1d3557' : '#fff',
              color: selectedCategory === cat ? '#fff' : '#222',
              cursor: 'pointer',
              textTransform: 'capitalize',
            }}
          >
            {cat}
          </button>
        ))}
        <button
          onClick={() => {
            fetchInventory();
            fetchMenuItems();
          }}
          style={{ marginLeft: 'auto', padding: '0.45rem 0.9rem', borderRadius: '4px', border: '1px solid #ccc', background: '#f8f9fa', cursor: 'pointer' }}
        >
          Refresh All
        </button>
      </div>

      {loading ? (
        <p>Loading inventory...</p>
      ) : filteredItems.length === 0 ? (
        <p style={{ color: '#666' }}>No inventory items found for this filter.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
            <thead>
              <tr style={{ background: '#f4f4f4', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Item</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Category</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Price</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Stock</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Low Stock Alert (&lt;)</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Status</th>
                <th style={{ padding: '0.75rem', borderBottom: '1px solid #ddd' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const threshold = Number(thresholdEdits[item._id] ?? item.lowStockThreshold ?? 20);
                const currentStock = Number(stockEdits[item._id] ?? item.stock);
                const isLow = currentStock < threshold;

                return (
                  <tr key={item._id} style={{ background: isLow ? '#fff5f5' : '#fff' }}>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                      <strong>{item.name}</strong>
                    </td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee', textTransform: 'capitalize' }}>
                      {item.category}
                    </td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                      ₹{item.price}
                    </td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                      <input
                        type="number"
                        min="0"
                        value={stockEdits[item._id] ?? ''}
                        onChange={(e) => setStockEdits({ ...stockEdits, [item._id]: e.target.value })}
                        style={{ width: '80px', padding: '0.35rem' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                      <input
                        type="number"
                        min="0"
                        value={thresholdEdits[item._id] ?? ''}
                        onChange={(e) => setThresholdEdits({ ...thresholdEdits, [item._id]: e.target.value })}
                        style={{ width: '80px', padding: '0.35rem' }}
                      />
                    </td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                      <span
                        style={{
                          padding: '0.25rem 0.6rem',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          background: isLow ? '#fee2e2' : '#dcfce7',
                          color: isLow ? '#b91c1c' : '#15803d',
                        }}
                      >
                        {isLow ? 'Low Stock' : 'Healthy'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #eee' }}>
                      <button
                        onClick={() => handleUpdateItem(item._id)}
                        disabled={savingId === item._id}
                        style={{ padding: '0.4rem 0.8rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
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
      <hr style={{ margin: '2.5rem 0' }} />
      <h3 style={{ marginTop: 0 }}>Preset Pizza Menu Items</h3>
      <p style={{ color: '#666', fontSize: '0.9rem' }}>
        Add new pizzas or toggle availability for customers on the Menu page.
      </p>

      <form
  onSubmit={handleCreateMenuItem}
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '0.65rem',
    padding: '1rem',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    marginBottom: '1.25rem',
  }}
>
  <input
    type="text"
    placeholder="Pizza Name"
    required
    value={newPizza.name}
    onChange={(e) => setNewPizza({ ...newPizza, name: e.target.value })}
    style={{ padding: '0.5rem' }}
  />
  <input
    type="number"
    placeholder="Price (₹)"
    min="1"
    required
    value={newPizza.price}
    onChange={(e) => setNewPizza({ ...newPizza, price: e.target.value })}
    style={{ padding: '0.5rem' }}
  />
  <select
    value={newPizza.isVeg ? 'veg' : 'non-veg'}
    onChange={(e) => setNewPizza({ ...newPizza, isVeg: e.target.value === 'veg' })}
    style={{ padding: '0.5rem', borderRadius: '4px' }}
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
    style={{ padding: '0.5rem' }}
  />
  <input
    type="url"
    placeholder="Image URL (optional)"
    value={newPizza.image}
    onChange={(e) => setNewPizza({ ...newPizza, image: e.target.value })}
    style={{ padding: '0.5rem' }}
  />
  <button
    type="submit"
    disabled={creatingPizza}
    style={{ padding: '0.5rem 0.9rem', background: '#1d3557', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
  >
    {creatingPizza ? 'Adding...' : '+ Add Pizza'}
  </button>
</form>

      {menuItems.length === 0 ? (
        <p style={{ color: '#666', fontSize: '0.9rem' }}>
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
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  background: '#fff',
                }}
              >
                <div>
                  <strong>{pizza.name}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#555' }}>{pizza.description}</div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <label style={{ fontSize: '0.85rem' }}>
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
                      style={{ width: '75px', padding: '0.35rem' }}
                    />
                  </label>

                  <label style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}>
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
                    style={{ padding: '0.4rem 0.75rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    {menuSavingId === pizza._id ? 'Saving...' : 'Save'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteMenuItem(pizza._id, pizza.name)}
                    style={{ padding: '0.4rem 0.75rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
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
  );
};

export default AdminDashboard;