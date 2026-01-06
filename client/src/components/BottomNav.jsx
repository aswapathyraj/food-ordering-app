import { useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { IonIcon } from '@ionic/react';
import { home, cart, person, heart } from 'ionicons/icons';
import { CartContext } from '../context/CartContext';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems } = useContext(CartContext);

  const cartCount = cartItems.length;

  const getIconColor = (path) => {
    return location.pathname.includes(path) ? 'text-red-500' : 'text-gray-600';
  };

  const navItems = [
    {
      name: 'Home',
      icon: home,
      path: '/menu',
      color: getIconColor('/menu'),
    },
    {
      name: 'Cart',
      icon: cart,
      path: '/cart',
      color: getIconColor('/cart'),
      badge: cartCount,
    },
    {
      name: 'Profile',
      icon: person,
      path: '/profile',
      color: getIconColor('/profile'),
    },
    {
      name: 'Favorites',
      icon: heart,
      path: '/favorites',
      color: getIconColor('/favorites'),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.1)] rounded-t-2xl z-50">
      <div className="flex justify-around items-center h-16 sm:h-20 lg:h-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-[env(safe-area-inset-bottom)]">
        {navItems.map((item) => (
          <button
            key={item.name}
            onClick={item.action || (() => navigate(item.path))}
            className="flex flex-col items-center justify-center w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-lg hover:bg-gray-50 transition-colors"
            aria-label={item.name}
          >
            <div className="relative">
              <IonIcon
                icon={item.icon}
                className={`text-xl sm:text-2xl lg:text-3xl ${item.color}`}
              />
              {item.badge > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5">
                  {item.badge}
                </span>
              )}
            </div>
            <span className={`text-xs sm:text-sm lg:text-base mt-1 ${item.color}`}>
              {item.name}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;