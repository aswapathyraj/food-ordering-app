import { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { CartContext } from '../context/CartContext';
import { FavoritesContext } from '../context/FavoritesContext';
import { IonIcon } from '@ionic/react';
import { searchOutline, arrowBackOutline, heartOutline, heart, add } from 'ionicons/icons';
import BottomNav from '../components/BottomNav';
import { BASE_URL } from '../config';
// MenuItem component (unchanged)
const MenuItem = ({
  item,
  onAddToCart,
  onToggleFavorite,
  isFavorite,
}) => {
  if (!item) return null;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    onAddToCart(item);
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    onToggleFavorite(item.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex items-center gap-6 bg-white rounded-2xl p-6 shadow-[0_4px_25px_-8px_rgba(0,0,0,0.25)] cursor-pointer w-full max-w-[380px] lg:max-w-none mx-auto"
      onClick={handleAddToCart}
    >
      <div className="flex-1">
        <h3 className="text-xl font-extrabold leading-tight text-gray-900">
          {item.name || 'Unknown Item'}
        </h3>
        <p className="mt-2 text-gray-600 leading-relaxed">
          {item.description || 'No description'}
        </p>
        <p className="mt-4 text-lg font-extrabold text-gray-900">
          ₹{(item.price || 0).toFixed(2)}
        </p>
      </div>
      <div className="relative shrink-0">
        <img
          src={item.image_base64 || 'https://picsum.photos/200/150'}
          alt={item.name || 'Product'}
          className="w-40 h-40 object-cover rounded-xl"
          loading="lazy"
        />
        <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/80 rounded-tl-[36px]" />
        <button
          onClick={handleAddToCart}
          className="absolute bottom-2 right-2 flex items-center justify-center w-10 h-10 rounded-full bg-gray-900 hover:scale-105 transition-transform"
          aria-label="Add to cart"
        >
          <IonIcon icon={add} className="text-white text-[26px]" />
        </button>
      </div>
      <button
        onClick={handleToggleFavorite}
        className="absolute top-4 right-4 flex items-center justify-center w-9 h-9 rounded-full bg-white shadow hover:bg-gray-100 transition-colors"
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <IonIcon
          icon={isFavorite ? heart : heartOutline}
          className={`text-xl ${isFavorite ? 'text-orange-500' : 'text-gray-700'}`}
        />
      </button>
    </motion.div>
  );
};

function MenuSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useContext(CartContext);
  const { favorites, toggleFavorite } = useContext(FavoritesContext);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const query = params.get('query') || '';
    setSearchQuery(query);

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/categories`);
        setCategories(res.data);
      } catch (err) {
        console.error('Fetch categories error:', err.response || err);
        setError('Failed to fetch categories');
      }
    };

    const fetchMenu = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${BASE_URL}/api/menu`);
        setMenuItems(res.data);
        setError('');
      } catch (err) {
        setError('Failed to fetch menu');
        console.error('Fetch menu error:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
    fetchMenu();
  }, [location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu/search?query=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate(`/menu`);
    }
  };

  const handleBack = () => {
    navigate(`/menu`);
  };

  // Filter menu items by search query
  const filteredItems = menuItems.filter(item => {
    if (!searchQuery.trim()) return false;
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query)
    );
  });

  // Group filtered items by category
  const groupedMenu = filteredItems.reduce((acc, item) => {
    const categoryName = item.category || 'Others';
    const category = categories.find((cat) => cat.name === categoryName) || {
      id: `others-${categoryName}`,
      name: categoryName,
    };
    if (!acc[category.id]) {
      acc[category.id] = { id: category.id, name: category.name, items: [] };
    }
    acc[category.id].items.push(item);
    return acc;
  }, {});

  const filteredMenu = Object.values(groupedMenu).filter(
    (section) => section.items.length > 0
  );

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={handleBack}
            className="flex items-center text-gray-700 hover:text-gray-900"
          >
            <IonIcon icon={arrowBackOutline} className="text-xl mr-2" />
            Back to Menu
          </button>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Menu Search
          </h2>
        </div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <form onSubmit={handleSearch} className="flex items-center gap-3 max-w-md">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search menu by name or description"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-2 pl-10 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-200 text-sm"
              />
              <IonIcon
                icon={searchOutline}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors duration-200 text-sm flex items-center"
            >
              Search
            </button>
          </form>
        </motion.div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Search Results */}
        <AnimatePresence>
          {loading ? (
            <p className="text-center text-gray-600 text-base sm:text-lg">
              Loading...
            </p>
          ) : filteredMenu.length === 0 ? (
            <p className="text-center text-gray-600 text-base sm:text-lg">
              No menu items found.
            </p>
          ) : (
            filteredMenu.map((section) => (
              <section key={section.id} className="mb-14">
                <motion.h3
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-2xl font-semibold text-gray-800 mb-8 pl-4 border-l-4 border-red-500"
                >
                  {section.name}
                </motion.h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence>
                    {section.items.map((item) =>
                      item ? (
                        <MenuItem
                          key={item.id}
                          item={item}
                          onAddToCart={addToCart}
                          onToggleFavorite={toggleFavorite}
                          isFavorite={
                            favorites.has ? favorites.has(item.id) : favorites.includes(item.id)
                          }
                        />
                      ) : null
                    )}
                  </AnimatePresence>
                </div>
              </section>
            ))
          )}
        </AnimatePresence>
      </div>
      <BottomNav />
    </div>
  );
}

export default MenuSearch;