import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { heart, heartOutline, add, arrowBack } from 'ionicons/icons';
import { FavoritesContext } from '../context/FavoritesContext';
import { CartContext } from '../context/CartContext';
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
      {/* Text Block */}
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

      {/* Image / Plus Overlay */}
      <div className="relative shrink-0">
        <img
          src={item.image_base64 || 'https://picsum.photos/200/150'}
          alt={item.name || 'Product'}
          className="w-40 h-40 object-cover rounded-xl"
          loading="lazy"
        />
        {/* Quarter-circle overlay */}
        <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/80 rounded-tl-[36px]" />
        {/* Add button */}
        <button
          onClick={handleAddToCart}
          className="absolute bottom-2 right-2 flex items-center justify-center w-10 h-10 rounded-full bg-gray-900 hover:scale-105 transition-transform"
          aria-label="Add to cart"
        >
          <IonIcon icon={add} className="text-white text-[26px]" />
        </button>
      </div>

      {/* Favorite Heart */}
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

function Favorites() {
  const { favorites, toggleFavorite } = useContext(FavoritesContext);
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    axios.get(`${BASE_URL}/api/menu`).then((res) => {
      setMenuItems(res.data);
    }).catch((err) => {
      console.error('Error fetching menu items:', err);
    });
  }, []);

  // Group favorite items by category
  const favoriteItems = menuItems.filter((item) => favorites.has ? favorites.has(item.id) : favorites.includes(item.id));
  const groupedFavorites = favoriteItems.reduce((acc, item) => {
    const category = item.category || 'Other';
    if (!acc[category]) {
      acc[category] = { id: category, name: category, items: [] };
    }
    acc[category].items.push(item);
    return acc;
  }, {});

  const filteredMenu = Object.values(groupedFavorites).filter(
    (section) => section.items.length > 0
  );

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 relative">
          <button
            onClick={() => navigate('/menu')}
            className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow z-10"
          >
            <IonIcon icon={arrowBack} className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-medium hidden md:inline">Back</span>
          </button>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full max-w-[400px]">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 truncate">Favorites</h1>
          </div>
        </div>

        {filteredMenu.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-28"
          >
            <h3 className="text-2xl font-semibold text-gray-800 mb-4">Your Favorites are Empty</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              You haven't added any items to your favorites yet. When you do, you'll see them here.
            </p>
            <button
              onClick={() => navigate('/menu')}
              className="px-8 py-3.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium shadow-sm hover:shadow-md"
            >
              Start Ordering
            </button>
          </motion.div>
        ) : (
          <AnimatePresence>
            {filteredMenu.map((section) => (
              <section key={section.id} className="mb-14">
                {section.items.length > 0 && (
                  <motion.h3
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-2xl font-semibold text-gray-800 mb-8 pl-4 border-l-4 border-red-500"
                  >
                    {section.name}
                  </motion.h3>
                )}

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
            ))}
          </AnimatePresence>
        )}
      </div>
      <BottomNav />
    </div>
  );
}

export default Favorites;