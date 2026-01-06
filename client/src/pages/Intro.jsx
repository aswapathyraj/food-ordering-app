import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

function Intro() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col p-4 sm:p-6 relative overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute -top-32 -right-32 w-64 h-64 rounded-full bg-red-400 bg-opacity-10" aria-hidden="true"></div>
      <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-red-400 bg-opacity-10" aria-hidden="true"></div>

      {/* Skip Button */}
      <button
        onClick={() => navigate('/menu')}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 py-2 px-4 text-gray-900 rounded-lg transition-colors font-medium"
        aria-label="Skip to menu as guest"
      >
        Skip
      </button>

      {/* Logo - Top Left in Mobile, Within Text Column in Desktop */}
      <div className="absolute top-4 left-4 sm:relative sm:mb-4 z-20 flex items-center space-x-2">
        <svg className="w-10 h-10 text-red-500" viewBox="0 0 24 24" fill="none" aria-label="Foodie Haven Logo">
          <path d="M12 2L22 12L12 22L2 12Z" stroke="currentColor" strokeWidth="2"/>
          <circle cx="12" cy="12" r="4" fill="currentColor"/>
        </svg>
        <h1 className="text-2xl font-bold text-gray-900">Digi Dine</h1>
      </div>

      {/* Main Content */}
      <div className="flex-grow flex items-center justify-center z-10 pt-16 sm:pt-0">
        <div className="w-full max-w-6xl grid gap-6 sm:grid-cols-2 items-center">
          {/* Left Column - Image */}
          <div className="flex justify-center order-first">
            <div className="relative">
              <img
                src="/food.png"
                alt="Food display with QR code"
                className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl rounded-2xl"
                loading="lazy"
                onError={(e) => {
                  console.error('Failed to load intro image:', e);
                  e.target.src = '/fallback-food.png';
                  e.target.alt = 'Fallback food image';
                }}
              />
            </div>
          </div>

          {/* Right Column - Text Content */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-8 order-last">
            {/* Headline & Description */}
            <header className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Scan. Order. <span className="text-red-500">Enjoy.</span>
              </h1>
              <p className="text-lg text-gray-600 max-w-md">
                The future of restaurant dining is here. No menus, no waiting - just seamless ordering through QR technology.
              </p>
            </header>

            {/* Auth Buttons */}
            <div className="w-full max-w-xs grid gap-4">
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3 px-6 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-100 transition-colors duration-200"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="w-full py-3 px-6 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors duration-200"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Intro;