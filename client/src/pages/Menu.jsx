import { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { CartContext } from '../context/CartContext';
import { FavoritesContext } from '../context/FavoritesContext';
import { IonIcon } from '@ionic/react';
import { heartOutline, heart, add, searchOutline } from 'ionicons/icons';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import BottomNav from '../components/BottomNav';
import { BASE_URL } from '../config';

// MenuItem component (unchanged)
const MenuItem = ({
  item,
  onAddToCart,
  onToggleFavorite,
  isFavorite,
  onShowDetails,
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
      className="relative flex items-center gap-6 bg-white rounded-2xl p-6 border border-gray-200 shadow-[0_4px_25px_-8px_rgba(0,0,0,0.25)] cursor-pointer w-full max-w-[380px] lg:max-w-none mx-auto hover:bg-gray-50"
      onClick={() => onShowDetails(item)}
    >
      <div className="flex-1">
        <h3 className="text-xl font-extrabold leading-tight text-gray-900">
          {item.name || 'Unknown Item'}
        </h3>
        <p className="mt-2 text-gray-600 leading-relaxed">
          {console.log(`MenuItem ${item.id} description:`, item.description)} {/* Debug log */}
          {item.description || 'No description'}
        </p>
        <p className="mt-4 text-lg font-extrabold text-gray-900">
          ₹{(item.price || 0).toFixed(2)}
        </p>
      </div>
      <div className="relative shrink-0">
        <img
          src={item.image_base64 || '/DIGI.png'}
          alt={item.name || 'Product'}
          className="w-40 h-40 object-cover rounded-xl"
          loading="lazy"
        />
        <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/80 rounded-tl-[36px]" />
        <button
          onClick={handleAddToCart}
          className="absolute bottom-2 right-2 flex items-center justify-center w-10 h-10 rounded-full bg-red-500 hover:bg-red-600 transition-transform"
          aria-label="Add to cart"
        >
          <IonIcon icon={add} className="text-white text-[26px]" />
        </button>
      </div>
      <button
        onClick={handleToggleFavorite}
        className="absolute top-4 right-4 flex items-center justify-center w-9 h-9 rounded-full bg-white border border-gray-200 hover:bg-gray-100 transition-colors"
        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        <IonIcon
          icon={isFavorite ? heart : heartOutline}
          className={`text-xl ${isFavorite ? 'text-red-500' : 'text-gray-700'}`}
        />
      </button>
    </motion.div>
  );
};

function Menu() {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [bannerDimensions, setBannerDimensions] = useState({});
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { addToCart } = useContext(CartContext);
  const { favorites, toggleFavorite } = useContext(FavoritesContext);
  const sliderRef = useRef(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/categories`);
        setCategories([{ id: 'all', name: 'All' }, ...res.data.filter(cat => !cat.is_hidden)]);
      } catch (err) {
        console.error('Fetch categories error:', err.response || err);
        setError('Failed to fetch categories');
      }
    };

    const fetchMenu = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/menu`);
        const visibleItems = res.data.filter(item => !item.is_hidden); // Filter out hidden items
        console.log('Menu items fetched:', visibleItems); // Debug log
        visibleItems.forEach(item => console.log(`Item ${item.id}: description = ${item.description}`)); // Debug log
        setMenuItems(visibleItems);
      } catch (err) {
        setError('Failed to fetch menu');
        console.error('Fetch menu error:', err.response || err);
      }
    };

    const fetchBanners = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/banners`);
        const bannersData = res.data;
        setBanners(bannersData);
        bannersData.forEach((banner) => {
          if (banner.image_base64) {
            const img = new Image();
            img.src = banner.image_base64;
            img.onload = () => {
              setBannerDimensions((prev) => ({
                ...prev,
                [banner.id]: {
                  width: img.naturalWidth,
                  height: img.naturalHeight,
                  aspectRatio: img.naturalWidth / img.naturalHeight,
                },
              }));
            };
            img.onerror = () => {
              setBannerDimensions((prev) => ({
                ...prev,
                [banner.id]: {
                  width: 1200,
                  height: 300,
                  aspectRatio: 4 / 1,
                },
              }));
            };
          } else {
            setBannerDimensions((prev) => ({
              ...prev,
              [banner.id]: {
                width: 1200,
                height: 300,
                aspectRatio: 4 / 1,
              },
            }));
          }
        });
      } catch (err) {
        console.error('Fetch banners error:', err.response || err);
      }
    };

    fetchCategories();
    fetchMenu();
    fetchBanners();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu/search?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
  };

  const handleShowDetails = (item) => {
    navigate(`/menu/item/${item.id}`, { state: { item } });
  };

  const filteredMenuItems = selectedCategory === 'all'
    ? menuItems
    : menuItems.filter((item) => item.category === categories.find((cat) => cat.id === selectedCategory)?.name);

  const groupedMenu = filteredMenuItems.reduce((acc, item) => {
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

  const sliderSettings = {
    dots: false,
    infinite: banners.length > 1,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: banners.length > 1,
    autoplaySpeed: 3000,
    arrows: true,
    adaptiveHeight: true,
    responsive: [
      {
        breakpoint: 414,
        settings: {
          arrows: false,
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white py-6 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Menu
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
                className="w-full p-2 pl-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              />
              <IonIcon
                icon={searchOutline}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 text-sm flex items-center"
            >
              Search
            </button>
          </form>
        </motion.div>

        {/* Banner Carousel */}
        {banners.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-10"
          >
            <Slider ref={sliderRef} {...sliderSettings}>
              {banners.map((banner) => {
                const dimensions = bannerDimensions[banner.id] || {
                  aspectRatio: 4 / 1,
                  width: 1200,
                  height: 300,
                };
                return (
                  <div key={banner.id} className="px-2">
                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
                      <div
                        className="relative w-full"
                        style={{ aspectRatio: dimensions.aspectRatio }}
                      >
                        {banner.image_base64 ? (
                          <img
                            src={banner.image_base64}
                            alt="Banner"
                            className="w-full h-full object-cover"
                            loading="lazy"
                            onError={(e) => (e.target.src = 'https://picsum.photos/1200/300')}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500">No Image</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </Slider>
          </motion.div>
        )}

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-8 flex flex-wrap gap-2"
        >
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategorySelect(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-red-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {category.name}
            </button>
          ))}
        </motion.div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-600 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Menu Items */}
        <AnimatePresence>
          {filteredMenu.length === 0 ? (
            <p className="text-center text-gray-600 text-base sm:text-lg">
              No menu items available for this category.
            </p>
          ) : (
            filteredMenu.map((section) => (
              <section key={section.id} className="mb-14">
                {section.items.length > 0 && (
                  <motion.h3
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-2xl font-semibold text-gray-900 mb-8 pl-4 border-l-4 border-red-500"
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
                          onShowDetails={handleShowDetails}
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

export default Menu;