import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { arrowBack } from 'ionicons/icons';
import { CartContext } from '../context/CartContext';
import { FavoritesContext } from '../context/FavoritesContext';
import BottomNav from '../components/BottomNav';
import { BASE_URL } from '../config';

function Profile() {
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);
  const { clearFavorites } = useContext(FavoritesContext);
  const [user, setUser] = useState({ id: '', username: '', email: '', phone: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        setError('User not authenticated');
        setLoading(false);
        navigate('/login');
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/api/users/${userId}`, {
          headers: {
            'x-user-id': userId,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch user data');
        }
        const data = await response.json();
        setUser({ id: data.id, username: data.username, email: data.email, phone: data.phone || '' });
        setFormData({ username: data.username, email: data.email, phone: data.phone || '' });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    const userId = localStorage.getItem('userId');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userPhone');
    localStorage.removeItem(`cart_${userId}`);
    localStorage.removeItem(`favorites_${userId}`);
    clearCart();
    clearFavorites();
    navigate('/login');
  };

  const goToOrderHistory = () => {
    navigate('/order-history');
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    setError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem('userId');
    if (!userId) {
      setError('User not authenticated');
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }

      const updatedUser = await response.json();
      setUser({ id: updatedUser.id, username: updatedUser.username, email: updatedUser.email, phone: updatedUser.phone || '' });
      setIsEditing(false);
      localStorage.setItem('userName', updatedUser.username);
      localStorage.setItem('userEmail', updatedUser.email);
      localStorage.setItem('userPhone', updatedUser.phone || '');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-white flex items-center justify-center"
      >
        <p className="text-lg text-gray-600">Loading...</p>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-white flex items-center justify-center"
      >
        <p className="text-lg text-red-600">{error}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-white flex flex-col items-center py-6 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24"
    >
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 relative">
          <button
            onClick={() => navigate('/menu')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            <IonIcon icon={arrowBack} className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 hidden sm:inline">Back</span>
          </button>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full max-w-[300px]">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">Your Profile</h1>
          </div>

          <button
            onClick={handleLogout}
            className="px-3 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors text-sm font-medium"
          >
            Logout
          </button>
        </div>

        {/* Profile Card */}
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-gray-200 rounded-xl p-6 space-y-6"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                <span className="text-xl font-semibold text-red-500">
                  {user.username.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{user.username}</h3>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>

            {/* Profile Details */}
            <div className="space-y-4">
              <div>
                <h4 className="text-base font-semibold text-gray-900">Account Details</h4>
                {isEditing ? (
                  <form onSubmit={handleUpdate} className="mt-3 space-y-3">
                    <div>
                      <label htmlFor="username" className="text-sm font-medium text-gray-600">
                        Username
                      </label>
                      <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleInputChange}
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="text-sm font-medium text-gray-600">
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="text-sm font-medium text-gray-600">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                        placeholder="Enter phone number"
                      />
                    </div>
                    {error && <p className="text-sm text-red-500">{error}</p>}
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={handleEditToggle}
                        className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-3 space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 font-medium">Username</span>
                      <span className="text-gray-900">{user.username}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 font-medium">Email</span>
                      <span className="text-gray-900">{user.email || 'Not provided'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 font-medium">Phone</span>
                      <span className="text-gray-900">{user.phone || 'Not provided'}</span>
                    </div>
                    <button
                      onClick={handleEditToggle}
                      className="mt-3 w-full px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                    >
                      Edit Profile
                    </button>
                  </div>
                )}
              </div>

              {/* Orders Section */}
              <div>
                <h4 className="text-base font-semibold text-gray-900">Orders</h4>
                <button
                  onClick={goToOrderHistory}
                  className="mt-2 w-full px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                >
                  View Order History
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <BottomNav />
    </motion.div>
  );
}

export default Profile;