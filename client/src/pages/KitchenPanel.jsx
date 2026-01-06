import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { restaurantOutline, logOutOutline } from 'ionicons/icons';
import { BASE_URL } from '../config';

const KitchenPanel = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userId] = useState(localStorage.getItem('userId'));
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('userId'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);

  // Format date function to handle invalid or missing dates
  const formatDate = (dateString) => {
    if (!dateString) {
      return 'N/A';
    }
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      return date.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch (err) {
      console.error('Error parsing date:', dateString, err);
      return 'Invalid Date';
    }
  };

  // Fetch orders from the backend
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/api/orders`, {
        headers: {
          'x-user-id': userId,
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch orders. Please check your credentials or network.');
      }
      const data = await response.json();
      setOrders(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        throw new Error('Invalid credentials');
      }
      const data = await response.json();
      if (data.role !== 'kitchen_staff') {
        throw new Error('Access restricted to kitchen staff');
      }
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('role', data.role);
      setIsAuthenticated(true);
      setLoginError(null);
      console.log('Login successful:', { username, userId: data.userId });
    } catch (err) {
      setLoginError(err.message);
      console.error('Login error:', err);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    setIsAuthenticated(false);
    setOrders([]);
  };

  // Update order status
  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`${BASE_URL}/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error('Failed to update order status');
      }
      await fetchOrders(); // Refresh orders after update
      console.log('Order status updated:', { orderId, status });
    } catch (err) {
      setError(err.message);
      console.error('Error updating order status:', err);
    }
  };

  // Fetch orders when authenticated
  useEffect(() => {
    if (isAuthenticated && userId) {
      fetchOrders();
    }
  }, [isAuthenticated, userId, fetchOrders]);

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Login form (fallback if userId is cleared)
  if (!userId) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
          <h1 className="text-2xl font-bold mb-6 text-center text-gray-900 flex items-center justify-center">
            <IonIcon icon={restaurantOutline} className="mr-2 text-red-500" />
            Kitchen Staff Login
          </h1>
          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2 text-sm" htmlFor="username">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter username"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2 text-sm" htmlFor="password">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter password"
                required
              />
            </div>
            {loginError && (
              <p className="text-red-500 text-sm mb-4">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 text-sm font-medium"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl font-semibold text-gray-900">Loading...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-red-500 text-xl">Error: {error}</div>
      </div>
    );
  }

  // Main panel
  return (
    <div className="min-h-screen bg-white py-6 px-4 sm:px-6 lg:px-8">
      <header className="mb-8 flex justify-between items-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center">
          <IonIcon icon={restaurantOutline} className="mr-2 text-red-500" />
          Kitchen Staff Panel
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 text-sm font-medium"
        >
          <IonIcon icon={logOutOutline} className="mr-1" />
          Logout
        </button>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white border border-gray-200 rounded-xl overflow-x-auto"
      >
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm">
              <th className="p-4 text-left">Order ID</th>
              <th className="p-4 text-left">Table No</th>
              <th className="p-4 text-left">Customer</th>
              <th className="p-4 text-left">Items</th>
              <th className="p-4 text-left">Total</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Date</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="7" className="p-4 text-center text-gray-600 text-sm">
                {orders.length === 0 ? 'No orders available' : ''}
              </td>
            </tr>
            {orders.map((order) => (
              <motion.tr
                key={order.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <td className="p-4 text-sm">#{order.id}</td>
                <td className="p-4 text-sm">{order.table_no || '-'}</td>
                <td className="p-4 text-sm">{order.username || 'Guest'}</td>
                <td className="p-4 text-sm">
                  <ul className="list-disc pl-5">
                    {order.items && Array.isArray(order.items) ? (
                      order.items.map((item, index) => (
                        <li key={index}>
                          {item.name} - ₹{item.price.toFixed(2)} x {item.quantity}
                        </li>
                      ))
                    ) : (
                      <li>No items available</li>
                    )}
                  </ul>
                </td>
                <td className="p-4 text-sm">₹{order.total.toFixed(2)}</td>
                <td className="p-4 text-sm">
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    className="border border-gray-200 rounded p-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {['Pending', 'Processing', 'Delivered', 'Cancelled'].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-4 text-sm">
                  {formatDate(order.created_at)}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
};

export default KitchenPanel;