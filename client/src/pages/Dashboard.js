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
    showDietBadge: true,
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
    showDietBadge: true,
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
    showDietBadge: true,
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
    showDietBadge: true,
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
    showDietBadge: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80',
  },

  // SIDES
  {
    _id: 'garlic-breadsticks',
    name: 'Herbed Garlic Bread',
    description: 'Warm baked garlic bread brushed with butter, herbs, and seasoning.',
    price: 129,
    rating: 4.5,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'veg-taco',
    name: 'Crunchy Veg Taco',
    description: 'Crispy taco shell packed with spiced beans, corn, salsa, and cheese.',
    price: 149,
    rating: 4.4,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'chicken-taco',
    name: 'Spiced Chicken Taco',
    description: 'Crisp taco shell filled with seasoned chicken, lettuce, salsa, and cheese.',
    price: 179,
    rating: 4.6,
    reviewCount: 0,
    isVeg: false,
    showDietBadge: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'pizza-pockets',
    name: 'Cheesy Pizza Pockets',
    description: 'Golden baked pockets stuffed with melted cheese, herbs, and tangy sauce.',
    price: 159,
    rating: 4.5,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1544982503-9f984c14501a?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'chicken-popcorn',
    name: 'Crispy Chicken Popcorn',
    description: 'Bite-sized golden fried chicken pieces seasoned with savory spices.',
    price: 199,
    rating: 4.7,
    reviewCount: 0,
    isVeg: false,
    showDietBadge: true,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80',
  },

  // BEVERAGES (No Veg / Non-Veg label)
  {
    _id: 'chilled-cola',
    name: 'Chilled Cola',
    description: 'Ice-cold carbonated cola served refreshing and crisp.',
    price: 65,
    rating: 4.4,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'lemon-mint-cooler',
    name: 'Lemon Mint Cooler',
    description: 'Sparkling citrus fizz with fresh mint and chilled ice.',
    price: 89,
    rating: 4.5,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'cold-coffee',
    name: 'Cold Coffee Frappe',
    description: 'Chilled blended coffee with a smooth, creamy finish.',
    price: 129,
    rating: 4.6,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80',
  },

  // DESSERTS (No Veg / Non-Veg label)
  {
    _id: 'choco-lava-cake',
    name: 'Choco Lava Cake',
    description: 'Warm chocolate cake with a soft, gooey melted chocolate center.',
    price: 109,
    rating: 4.8,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'fudge-brownie',
    name: 'Chocolate Fudge Brownie',
    description: 'Rich, dense chocolate brownie square with deep cocoa flavor.',
    price: 129,
    rating: 4.6,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=600&q=80',
  },
  {
    _id: 'cinnamon-bites',
    name: 'Cinnamon Sugar Bites',
    description: 'Warm dough bites tossed in cinnamon sugar for a sweet finish.',
    price: 119,
    rating: 4.4,
    reviewCount: 0,
    isVeg: true,
    showDietBadge: false,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
  },
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=600&q=80';

const NON_VEG_KEYWORDS = [
  'pepperoni',
  'chicken',
  'bbq chicken',
  'meat',
  'salami',
  'bacon',
  'ham',
  'sausage',
  'prawn',
  'shrimp',
  'fish',
  'tuna',
  'mutton',
  'lamb',
  'keema',
  'non-veg',
  'non veg',
];

const shouldShowDietBadge = (item) => {
  if (typeof item.showDietBadge === 'boolean') return item.showDietBadge;
  const cat = (item.category || '').toString().trim().toLowerCase();
  return cat !== 'beverage' && cat !== 'beverages' && cat !== 'dessert' && cat !== 'desserts';
};

const inferIsVeg = (pizza) => {
  const text = `${pizza.name || ''} ${pizza.description || ''} ${pizza.category || ''}`.toLowerCase();
  const hasNonVegWord = NON_VEG_KEYWORDS.some((word) => text.includes(word));

  if (hasNonVegWord) return false;
  if (typeof pizza.isVeg === 'boolean') return pizza.isVeg;
  return true;
};

const normalizeSummaryMap = (rawMap = {}) => {
  const normalized = {};
  Object.entries(rawMap).forEach(([key, val]) => {
    normalized[key.toString().trim().toLowerCase()] = val;
  });
  return normalized;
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

const buildFavoriteLookup = (favoritesData) => {
  const list = Array.isArray(favoritesData)
    ? favoritesData
    : favoritesData?.favorites || [];

  const byKey = new Map();
  list.forEach((fav) => {
    if (!fav || typeof fav !== 'object') return;
    const favDocId = fav._id ? String(fav._id) : '';
    [fav.pizzaId, fav._id, fav.id, fav.name].forEach((val) => {
      if (val) {
        byKey.set(String(val).trim().toLowerCase(), favDocId || String(val));
      }
    });
  });
  return byKey;
};

const getMatchedFavoriteId = (pizza, favoriteLookup) => {
  if (!favoriteLookup || favoriteLookup.size === 0) return null;
  const candidates = [pizza.pizzaKey, pizza._id, pizza.id, pizza.name]
    .filter(Boolean)
    .map((k) => String(k).trim().toLowerCase());

  for (const key of candidates) {
    if (favoriteLookup.has(key)) {
      return favoriteLookup.get(key) || key;
    }
  }
  return null;
};

const PizzaCard = ({ pizza, favoriteId, onOpenReview, onFavoriteChange }) => {
  const [qty, setQty] = useState(1);
  const { addToCart } = useContext(CartContext);
  const isFav = Boolean(favoriteId);
  const [favBusy, setFavBusy] = useState(false);

  const isAvailable = pizza.isAvailable !== false;
  const showDiet = shouldShowDietBadge(pizza);
  const isVeg = inferIsVeg(pizza);
  const rating = Number(pizza.rating ?? 4.4).toFixed(1);
  const reviewCount = Number(pizza.reviewCount || 0);
  const imgSrc = pizza.image || FALLBACK_IMAGE;

  const handleToggleFavorite = async () => {
    if (favBusy) return;
    setFavBusy(true);
    const pizzaId = pizza._id || pizza.id || pizza.name;

    try {
      if (!isFav) {
        const { data } = await API.post('/users/favorites', {
          pizzaId,
          name: pizza.name,
          price: pizza.price,
          description: pizza.description,
          image: pizza.image,
        });
        if (onFavoriteChange) onFavoriteChange(data);
      } else {
        const deleteTarget = favoriteId || pizzaId;
        const { data } = await API.delete(`/users/favorites/${encodeURIComponent(deleteTarget)}`);
        if (onFavoriteChange) onFavoriteChange(data);
      }
    } catch (err) {
      console.error('Favorite action failed:', err.response?.data || err.message);
    } finally {
      setFavBusy(false);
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
                disabled={favBusy}
                aria-label={`${isFav ? 'Remove' : 'Save'} ${pizza.name} ${isFav ? 'from' : 'to'} favorites`}
                style={{ background: 'none', border: 'none', cursor: favBusy ? 'not-allowed' : 'pointer', fontSize: '1.1rem', padding: 0 }}
              >
                {isFav ? '❤️' : '🤍'}
              </button>
            </div>
            <strong>₹{pizza.price}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem', marginTop: '0.4rem', fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {showDiet && (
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
              )}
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
  const [favoriteLookup, setFavoriteLookup] = useState(() => new Map());
  const [selectedPizzaForReview, setSelectedPizzaForReview] = useState(null);

  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [dietFilter, setDietFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('all');
  const [minRating, setMinRating] = useState('0');
  const [sortBy, setSortBy] = useState('default');

  const loadMenuAndRatings = useCallback(async () => {
    let summaryMap = {};
    try {
      const { data: summaryData } = await API.get('/reviews/summary/all');
      if (summaryData && typeof summaryData === 'object') {
        summaryMap = normalizeSummaryMap(summaryData);
      }
    } catch {
      // Keep default ratings if review summary endpoint fails
    }

    try {
      const { data: favData } = await API.get('/users/favorites');
      setFavoriteLookup(buildFavoriteLookup(favData));
    } catch {
      setFavoriteLookup(new Map());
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
      // Fall back to preset pizzas if /menu fails
    }

    setPizzas(DEFAULT_PRESET_PIZZAS.map((p) => applyReviewSummary(p, summaryMap)));
  }, []);

  useEffect(() => {
    loadMenuAndRatings();
  }, [loadMenuAndRatings]);

  const handleFavoriteChange = useCallback((updatedFavoritesData) => {
    setFavoriteLookup(buildFavoriteLookup(updatedFavoritesData));
  }, []);

  const handleReviewSaved = ({ pizzaKey, pizzaName, summary }) => {
    if (!summary) return;
    const normalizedKey = (pizzaKey || '').toString().trim().toLowerCase();
    const normalizedName = (pizzaName || '').trim().toLowerCase();

    setPizzas((prev) =>
      prev.map((p) => {
        const keys = [p.pizzaKey, p._id, p.id, p.name]
          .filter(Boolean)
          .map((k) => k.toString().trim().toLowerCase());
        if (keys.includes(normalizedKey) || p.name?.trim().toLowerCase() === normalizedName) {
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
      if (favoritesOnly && !getMatchedFavoriteId(pizza, favoriteLookup)) {
        return false;
      }

      if (dietFilter !== 'all' && shouldShowDietBadge(pizza)) {
        const veg = inferIsVeg(pizza);
        if (dietFilter === 'veg' && !veg) return false;
        if (dietFilter === 'non-veg' && veg) return false;
      }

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
  }, [pizzas, favoritesOnly, favoriteLookup, dietFilter, maxPrice, minRating, sortBy]);

  const resetFilters = () => {
    setFavoritesOnly(false);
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
          <p style={{ margin: '0.25rem 0 0 0', color: '#666' }}>Filter by favorites, diet, price, or rating, pick quantities, or build your own.</p>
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
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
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

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            aria-pressed={favoritesOnly}
            style={{
              padding: '0.4rem 0.75rem',
              borderRadius: '4px',
              border: `1px solid ${favoritesOnly ? '#e63946' : '#cbd5e1'}`,
              background: favoritesOnly ? '#ffe5e7' : '#fff',
              color: favoritesOnly ? '#b91c1c' : '#1e293b',
              cursor: 'pointer',
              fontWeight: favoritesOnly ? 'bold' : 'normal',
            }}
          >
            {favoritesOnly ? '❤️ Favorites' : '🤍 Favorites'}
          </button>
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
          <p style={{ color: '#555', marginTop: 0 }}>
            {favoritesOnly
              ? 'No favorite pizzas match your selected filters yet.'
              : 'No pizzas match your selected filters.'}
          </p>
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
          {filteredPizzas.map((pizza, index) => (
            <PizzaCard
              key={`${pizza._id || pizza.id || pizza.name}-${index}`}
              pizza={pizza}
              favoriteId={getMatchedFavoriteId(pizza, favoriteLookup)}
              onOpenReview={(item) => setSelectedPizzaForReview(item)}
              onFavoriteChange={handleFavoriteChange}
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