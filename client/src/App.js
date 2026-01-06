import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Intro from './pages/Intro';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Menu from './pages/Menu';
import MenuSearch from './pages/MenuSearch';
import Favorites from './pages/Favorites';
import Cart, { CheckoutSection } from './pages/Cart'; // Import CheckoutSection
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import OrderHistory from './pages/OrderHistory';
import MyOrder from './pages/MyOrder';
import KitchenPanel from './pages/KitchenPanel';
import ProductDetail from './pages/ProductDetail';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { AnimatePresence } from 'framer-motion';

function ProtectedRoute({ children, adminOnly = false, kitchenStaffOnly = false }) {
  const userId = localStorage.getItem('userId');
  const role = localStorage.getItem('role');

  if (!userId) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && role !== 'admin') {
    return <Navigate to="/menu" />;
  }

  if (kitchenStaffOnly && role !== 'kitchen_staff') {
    return <Navigate to="/menu" />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <CartProvider>
        <FavoritesProvider>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Intro />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/menu/item/:itemId" element={<ProductDetail />} />
              <Route path="/menu/search" element={<MenuSearch />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<CheckoutSection />} /> {/* Added checkout route */}
              <Route
                path="/favorites"
                element={
                  <ProtectedRoute>
                    <Favorites />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order-history"
                element={
                  <ProtectedRoute>
                    <OrderHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order/:id"
                element={
                  <ProtectedRoute>
                    <MyOrder />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/kitchen"
                element={
                  <ProtectedRoute kitchenStaffOnly={true}>
                    <KitchenPanel />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/intro" />} />
            </Routes>
          </AnimatePresence>
        </FavoritesProvider>
      </CartProvider>
    </Router>
  );
}

export default App;