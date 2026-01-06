import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BASE_URL } from '../config';
import { IonIcon } from '@ionic/react';
import { eye, eyeOff } from 'ionicons/icons';

const Signup = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Extract table number from query parameters
  const queryParams = new URLSearchParams(location.search);
  const tableNumber = queryParams.get('table') || '1'; // Default to table 1 if not provided

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please enter both username and password');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Signup attempt:', { username, email });
      const res = await axios.post(`${BASE_URL}/api/signup`, {
        username,
        password,
        email,
      });
      console.log('Signup response:', res.data);
      localStorage.setItem('userId', res.data.userId);
      localStorage.setItem('role', res.data.role || 'user'); // Default to 'user' if role not provided
      setError('');
      navigate(`/menu`);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Signup failed';
      setError(errorMessage);
      console.error('Signup error:', err.response?.data || err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    console.log('Back clicked');
    navigate(`/`);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col p-4 sm:p-6 relative overflow-hidden"
    >
      <div className="absolute -top-32 -right-32 w-64 h-64 rounded-full bg-red-400 bg-opacity-10" aria-hidden="true"></div>
      <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-red-400 bg-opacity-10" aria-hidden="true"></div>

      <button
        onClick={handleBack}
        aria-label="Go back to intro"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 py-2 px-4 text-gray-600 hover:text-gray-900 transition-all duration-150 flex items-center"
      >
        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </button>

      <div className="flex-grow flex items-center justify-center z-10 pt-16 sm:pt-0">
        <div className="w-full max-w-6xl grid gap-6 sm:grid-cols-2 items-center">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-8 order-last sm:order-first">
            <div className="flex items-center space-x-2 mb-0">
              <svg className="w-10 h-10 text-red-500" viewBox="0 0 24 24" fill="none" aria-label="FoodApp Logo">
                <path d="M12 2L22 12L12 22L2 12Z" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="12" r="4" fill="currentColor" />
              </svg>
              <h1 className="text-2xl font-bold text-gray-900">Digi Dine</h1>
            </div>

            <div className="w-full max-w-sm space-y-6">
              <header className="space-y-2">
                <h2 id="signup-heading" className="text-3xl font-bold text-gray-900">Create an account</h2>
                <p className="text-gray-600">Sign up to start ordering</p>
              </header>

              <form onSubmit={handleSubmit} aria-labelledby="signup-heading" className="space-y-4">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1 text-left">
                    Username
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="yourusername"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 text-left">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1 text-left">
                    Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 mt-6"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <IonIcon
                      icon={showPassword ? eyeOff : eye}
                      className="h-5 w-5 text-gray-500"
                    />
                  </button>
                </div>

                {error && (
                  <div className="text-sm text-red-500 text-left" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3 px-6 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isLoading ? 'Signing Up...' : 'Sign Up'}
                </button>
              </form>

              <p className="text-center text-sm text-gray-600">
                Already have an account?{' '}
                <Link to={`/login`} className="text-red-500 hover:text-red-600 font-medium">
                  Login
                </Link>
              </p>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative">
              <img
                src="/food.png"
                alt="Person using FoodApp"
                className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl rounded-2xl"
                loading="lazy"
                onError={(e) => {
                  console.error('Failed to load signup image:', e);
                  e.target.src = 'https://picsum.photos/400/600';
                  e.target.alt = 'Fallback signup image';
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Signup;