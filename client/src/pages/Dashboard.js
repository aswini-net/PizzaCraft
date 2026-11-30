import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import API from '../services/api';
import ReviewModal from '../components/ReviewModal';

const DEFAULT_PRESET_PIZZAS = [
  {
    _id: 'margherita',
    name: 'Classic Margherita',
    description: 'Fresh tomato sauce, melted mozzarella, and sweet basil.',
    price: 249,
    rating: 4.5,
    reviewCount: 0,
    isVeg: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'farmhouse',
    name: 'Garden Farmhouse',
    description: 'Crisp capsicum, red onions, juicy tomatoes, and mushrooms.',
    price: 349,
    rating: 4.3,
    reviewCount: 0,
    isVeg: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'paneer-tikka',
    name: 'Spicy Paneer Tikka',
    description: 'Marinated paneer cubes, jalapenos, onions, and spicy drizzle.',
    price: 399,
    rating: 4.7,
    reviewCount: 0,
    isVeg: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'cheese-burst',
    name: 'Loaded Cheese Burst',
    description: 'Creamy liquid cheese crust with mozzarella, cheddar, and olives.',
    price: 429,
    rating: 4.6,
    reviewCount: 0,
    isVeg: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'pepperoni-kick',
    name: 'Pepperoni & Jalapeno Kick',
    description: 'Zesty pepperoni slices, spicy jalapenos, melted mozzarella, and tomato sauce.',
    price: 459,
    rating: 4.8,
    reviewCount: 0,
    isVeg: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80',
  },
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80';

const inferIsVeg = (pizza) => {
  if (typeof pizza.isVeg === 'boolean') return pizza.isVeg;
  const text = `${pizza.name || ''} ${pizza.description || ''}`.toLowerCase();
  const nonVegKeywords = ['pepperoni', 'chicken', 'bbq chicken', 'meat', 'salami', 'bacon', 'prawn', 'shrimp'];
  return !nonVegKeywords.some((word) => text.includes(word));
};

const applyReviewSummary = (pizza, summaryMap) => {
  const keys = [pizza._id, pizza.id, pizza.name]
    .filter(Boolean)
    .map((k) => k.toString().trim().toLowerCase());

  const matchedKey = keys.find((k) => summaryMap[k]);
  if (!matchedKey) return pizza;

  const { averageRating, reviewCount } = summaryMap[matchedKey];
  return {
    ...pizza,
    pizzaKey: matchedKey,
    rating: Number(averageRating),
    reviewCount: Number(reviewCount || 0),
  };
};

const PizzaCard = ({ pizza, onOpenReview }) => {
  const [qty, setQty] = useState(1);
  const { addToCart } = useContext(CartContext);
  const [isFav, setIsFav] = useState(false);
  const isAvailable = pizza.isAvailable !== false;
  const isVeg = inferIsVeg(pizza);
  const rating = Number(pizza.rating ?? 4.4).toFixed(1);
  const reviewCount = Number(pizza.reviewCount || 0);
  const imgSrc = pizza.image || FALLBACK_IMAGE;

  const handleToggleFavorite = async () => {
    try {
      if (!isFav) {
        await API.post('/users/favorites', {
          pizzaId: pizza._id || pizza.id,
          name: pizza.name,
          price: pizza.price,
          description: pizza.description,
          image: pizza.image,
        });
        setIsFav(true);
      }
    } catch (err) {
      console.error('Favorite action failed:', err);
    }
  };

  const handleAdd = () => {
    if (!isAvailable) return;
    addToCart(
      {
        id: pizza._id || pizza.id || pizza.name,
        name: pizza.name,
        description: pizza.description,
        image: imgSrc,
        price: pizza.price,
        type: 'preset',
        quantity: qty,
      },
      true
    );
    setQty(1);
  };

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden', background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: isAvailable ? 1 : 0.7 }}>
      <div>
        <img
          src={imgSrc}
          alt={pizza.name}
          style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }}
        />
        <div style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <h3 style={{ margin: 0 }}>{pizza.name}</h3>
              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={`Save ${pizza.name} to favorites`}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}
              >
                {isFav ? '❤️' : '🤍'}
              </button>
            </div>
            <strong>₹{pizza.price}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', marginTop: '0.4rem', fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  background: isVeg ? '#dcfce7' : '#fee2e2',
                  color: isVeg ? '#15803d' : '#b91c1c',
                }}
              >
                {isVeg ? 'Veg' : 'Non-Veg'}
              </span>
              <span style={{ color: '#444', fontWeight: 'bold' }}>
                ★ {rating} {reviewCount > 0 ? `(${reviewCount})` : ''}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenReview(pizza)}
              style={{
                background: 'none',
                border: 'none',
                color: '#1d3557',
                textDecoration: 'underline',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: '600',
                padding: 0,
              }}
            >
              Reviews
            </button>
          </div>

          <p style={{ color: '#555', fontSize: '0.9rem', marginTop: '0.5rem' }}>{pizza.description}</p>
        </div>
      </div>

      <div style={{ padding: '0 1rem 1rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isAvailable ? (
          <>
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              style={{ width: '30px', height: '30px', cursor: 'pointer' }}
            >
              -
            </button>
            <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 'bold' }}>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              style={{ width: '30px', height: '30px', cursor: 'pointer' }}
            >
              +
            </button>

            <button
              type="button"
              onClick={handleAdd}
              style={{
                marginLeft: 'auto',
                padding: '0.5rem 0.9rem',
                background: '#e63946',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Add to Cart · ₹{pizza.price * qty}
            </button>
          </>
        ) : (
          <span style={{ color: '#b91c1c', fontWeight: 'bold', fontSize: '0.9rem' }}>
            Currently Unavailable
          </span>
        )}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { totalCount, setIsCartOpen } = useContext(CartContext);
  const [pizzas, setPizzas] = useState(DEFAULT_PRESET_PIZZAS);
  const [selectedPizzaForReview, setSelectedPizzaForReview] = useState(null);

  // Filter & sort states
  const [dietFilter, setDietFilter] = useState('all'); // 'all' | 'veg' | 'non-veg'
  const [maxPrice, setMaxPrice] = useState('all'); // 'all' | '300' | '400' | '500'
  const [minRating, setMinRating] = useState('0'); // '0' | '4.0' | '4.5'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price-asc' | 'price-desc' | 'rating-desc'

  const loadMenuAndRatings = useCallback(async () => {
    let summaryMap = {};
    try {
      const { data: summaryData } = await API.get('/reviews/summary/all');
      if (summaryData && typeof summaryData === 'object') {
        summaryMap = summaryData;
      }
    } catch {
      // Fall back to default ratings if review summary endpoint is unavailable
    }

    try {
      const { data } = await API.get('/menu');
      if (Array.isArray(data) && data.length > 0) {
        const dbNames = new Set(data.map((item) => item.name?.trim().toLowerCase()));
        const remainingDefaults = DEFAULT_PRESET_PIZZAS.filter(
          (def) => !dbNames.has(def.name.trim().toLowerCase())
        );
        const merged = [...data, ...remainingDefaults].map((p) => applyReviewSummary(p, summaryMap));
        setPizzas(merged);
        return;
      }
    } catch {
      // Keep default preset pizzas if /menu isn't available
    }

    setPizzas(DEFAULT_PRESET_PIZZAS.map((p) => applyReviewSummary(p, summaryMap)));
  }, []);

  useEffect(() => {
    loadMenuAndRatings();
  }, [loadMenuAndRatings]);

  const handleReviewSaved = ({ pizzaKey, pizzaName, summary }) => {
    if (!summary) return;
    const normalizedName = (pizzaName || '').trim().toLowerCase();
    setPizzas((prev) =>
      prev.map((p) => {
        const keys = [p.pizzaKey, p._id, p.id, p.name]
          .filter(Boolean)
          .map((k) => k.toString().trim().toLowerCase());
        if (keys.includes(pizzaKey) || p.name?.trim().toLowerCase() === normalizedName) {
          return {
            ...p,
            rating: Number(summary.averageRating),
            reviewCount: Number(summary.reviewCount || 0),
          };
        }
        return p;
      })
    );
  };

  const filteredPizzas = useMemo(() => {
    const list = pizzas.filter((pizza) => {
      const veg = inferIsVeg(pizza);
      if (dietFilter === 'veg' && !veg) return false;
      if (dietFilter === 'non-veg' && veg) return false;

      if (maxPrice !== 'all' && Number(pizza.price) > Number(maxPrice)) return false;

      const rating = Number(pizza.rating ?? 4.4);
      if (rating < Number(minRating)) return false;

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === 'rating-desc') {
      return [...list].sort((a, b) => Number(b.rating ?? 4.4) - Number(a.rating ?? 4.4));
    }
    return list;
  }, [pizzas, dietFilter, maxPrice, minRating, sortBy]);

  const resetFilters = () => {
    setDietFilter('all');
    setMaxPrice('all');
    setMinRating('0');
    setSortBy('default');
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Pizza Menu</h2>
          <p style={{ margin: '0.25rem 0 0 0', color: '#666' }}>Filter by diet, price, or rating, pick quantities, or build your own.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => navigate('/customize')}
            style={{ padding: '0.6rem 1rem', background: '#1d3557', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            + Build Custom Pizza
          </button>
          {totalCount > 0 && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              style={{ padding: '0.6rem 1rem', background: '#2a9d8f', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              View Cart ({totalCount})
            </button>
          )}
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          padding: '0.85rem 1rem',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {[
            { key: 'all', label: 'All' },
            { key: 'veg', label: 'Veg' },
            { key: 'non-veg', label: 'Non-Veg' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDietFilter(tab.key)}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '4px',
                border: '1px solid #cbd5e1',
                background: dietFilter === tab.key ? '#1d3557' : '#fff',
                color: dietFilter === tab.key ? '#fff' : '#1e293b',
                cursor: 'pointer',
                fontWeight: dietFilter === tab.key ? 'bold' : 'normal',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          Max Price:
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="all">Any Price</option>
            <option value="300">Under ₹300</option>
            <option value="400">Under ₹400</option>
            <option value="500">Under ₹500</option>
          </select>
        </label>

        <label style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          Rating:
          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="0">All Ratings</option>
            <option value="4.0">4.0★ & above</option>
            <option value="4.5">4.5★ & above</option>
          </select>
        </label>

        <label style={{ fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          Sort:
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Highest Rated</option>
          </select>
        </label>

        <button
          type="button"
          onClick={resetFilters}
          style={{ marginLeft: 'auto', padding: '0.4rem 0.75rem', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
        >
          Reset
        </button>
      </div>

      {filteredPizzas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
          <p style={{ color: '#555', marginTop: 0 }}>No pizzas match your selected filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            style={{ padding: '0.5rem 1rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '1.25rem' }}>
          {filteredPizzas.map((pizza) => (
            <PizzaCard
              key={pizza._id || pizza.id || pizza.name}
              pizza={pizza}
              onOpenReview={(item) => setSelectedPizzaForReview(item)}
            />
          ))}
        </div>
      )}

      {selectedPizzaForReview && (
        <ReviewModal
          pizza={selectedPizzaForReview}
          onClose={() => setSelectedPizzaForReview(null)}
          onReviewSaved={handleReviewSaved}
        />
      )}
    </div>
  );
};

export default Dashboard;