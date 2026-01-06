import { useEffect, useContext } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CartContext } from '../context/CartContext';
import { FavoritesContext } from '../context/FavoritesContext';
import { IonIcon } from '@ionic/react';
import { heartOutline, heart, add, arrowBackOutline } from 'ionicons/icons';
import BottomNav from '../components/BottomNav';

const ProductDetail = () => {
  const { itemId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { favorites, toggleFavorite } = useContext(FavoritesContext);
  const item = state?.item; // Item data passed via navigation state
  const isFavorite = item && (favorites.has ? favorites.has(item.id) : favorites.includes(item.id));
  const bottomNavHeight = 80; // Adjust if BottomNav height is different

  // Navigate back if no item data is provided
  useEffect(() => {
    if (!item) {
      navigate(`/menu`);
    }
  }, [item, navigate]);

  if (!item) {
    return null;
  }

  const handleBack = () => {
    navigate(`/menu`);
  };

  return (
    <motion.div
      initial={{ y: "100vh" }}
      animate={{ y: 0 }}
      exit={{ y: "100vh" }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="min-h-screen bg-gray-100 py-6 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24 flex flex-col"
      style={{ paddingBottom: `${bottomNavHeight}px` }}
    >
      <div className="max-w-md mx-auto flex-1">
        <button
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-gray-700 hover:text-gray-900"
        >
          <IonIcon icon={arrowBackOutline} className="text-xl" />
          <span>Back to Menu</span>
        </button>

        <img
          src={item.image_base64 || 'https://picsum.photos/400/300'}
          alt={item.name || 'Product'}
          className="w-full h-64 object-cover rounded-xl mb-4"
          loading="lazy"
        />

        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
          {item.name || 'Unknown Item'}
        </h2>

        <p className="text-gray-600 mb-4">{item.description || 'No description available'}</p>

        <p className="text-xl font-bold text-gray-900 mb-4">
          ₹{(item.price || 0).toFixed(2)}
        </p>

        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => addToCart(item)}
            className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
          >
            <IonIcon icon={add} className="text-lg" />
            Add to Cart
          </button>
          <button
            onClick={() => toggleFavorite(item.id)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-md hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <IonIcon
              icon={isFavorite ? heart : heartOutline}
              className={`text-lg ${isFavorite ? 'text-orange-500' : 'text-gray-700'}`}
            />
            {isFavorite ? 'Remove Favorite' : 'Add to Favorite'}
          </button>
        </div>

        {item.additional_info && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Additional Information</h3>
            <p className="text-gray-600">{item.additional_info}</p>
          </div>
        )}
      </div>
      <BottomNav />
    </motion.div>
  );
};

export default ProductDetail;