import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import BottomNav from '../components/BottomNav';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { BASE_URL } from '../config';

// Bill component, updated to handle missing items and invalid dates
const Bill = ({ orderDetails, onBack }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 bg-gray-100 min-h-screen flex flex-col pb-20 sm:pb-24"
    >
      <div className="flex items-center mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          <span className="text-gray-700 font-medium">Back to Order History</span>
        </button>
      </div>
      <div className="max-w-2xl mx-auto w-full space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold mb-4">Order Receipt</h2>
          <p className="text-gray-600 mb-4">Thank you for your order!</p>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Order ID</span>
              <span className="font-medium">{orderDetails.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Table Number</span>
              <span className="font-medium">{orderDetails.table_no || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Order Date</span>
              <span className="font-medium">
                {orderDetails.created_at
                  ? new Date(orderDetails.created_at).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method</span>
              <span className="font-medium">
                {orderDetails.payment_method
                  ? orderDetails.payment_method.charAt(0).toUpperCase() + orderDetails.payment_method.slice(1)
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Status</span>
              <span className={`font-medium ${orderDetails.payment_status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                {orderDetails.payment_status === 'paid' ? 'Paid' : 'Not Paid'}
              </span>
            </div>
            {orderDetails.payment_method === 'online' && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction ID</span>
                  <span className="font-medium">{orderDetails.transaction_id || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction Date</span>
                  <span className="font-medium">
                    {orderDetails.transaction_date
                      ? new Date(orderDetails.transaction_date).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : 'N/A'}
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Order Details</h3>
            {orderDetails.items && Array.isArray(orderDetails.items) && orderDetails.items.length > 0 ? (
              orderDetails.items.map(item => (
                <div key={item.id} className="flex justify-between text-gray-800 mb-2">
                  <span>{item.name} (x{item.quantity})</span>
                  <span>₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-600">No items available for this order.</p>
            )}
          </div>
          <div className="mt-6 space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">₹{orderDetails.subtotal ? orderDetails.subtotal.toFixed(2) : '0.00'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span className="font-medium">₹{orderDetails.tax ? orderDetails.tax.toFixed(2) : '0.00'}</span>
            </div>
            <div className="flex justify-between border-t pt-4">
              <span className="font-semibold text-lg">Total</span>
              <span className="font-semibold text-lg">₹{orderDetails.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
      <BottomNav />
    </motion.div>
  );
};

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showBill, setShowBill] = useState(false);
  const navigate = useNavigate();

  const fetchOrders = useCallback(async () => {
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        setError('Please log in to view order history');
        navigate('/login');
        return;
      }
      const response = await axios.get(`${BASE_URL}/api/orders/history`, {
        headers: { 'x-user-id': userId },
      });
      console.log('Order history fetched:', response.data);
      setOrders(response.data);
      setError('');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to fetch order history';
      setError(errorMessage);
      console.error('Order history error:', err.response?.data || err.message);
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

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

  const handleViewBill = async (order) => {
    let orderDetails = { ...order };

    // If order.items is undefined or not an array, fetch detailed order data
    if (!order.items || !Array.isArray(order.items)) {
      try {
        const response = await axios.get(`${BASE_URL}/api/orders/${order.id}`, {
          headers: { 'x-user-id': localStorage.getItem('userId') },
        });
        orderDetails = response.data;
        console.log('Detailed order fetched:', orderDetails);
      } catch (err) {
        setError('Failed to fetch order details');
        console.error('Fetch order details error:', err.response?.data || err.message);
        return;
      }
    }

    // Calculate subtotal and tax if items are available
    const subtotal = orderDetails.items && Array.isArray(orderDetails.items)
      ? orderDetails.items.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0)
      : 0;
    const tax = subtotal * 0.1; // 10% tax, consistent with CartSection
    orderDetails = {
      ...orderDetails,
      subtotal,
      tax,
      total: orderDetails.total || subtotal + tax, // Use API total if available
    };

    setSelectedOrder(orderDetails);
    setShowBill(true);
  };

  if (showBill && selectedOrder) {
    return (
      <Bill
        orderDetails={selectedOrder}
        onBack={() => setShowBill(false)}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 bg-gray-100 min-h-screen flex flex-col pb-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6 relative">
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow z-10"
        >
          <ArrowLeftIcon className="w-6 h-6 text-gray-600" />
          <span className="text-gray-700 font-medium text-base">Back</span>
        </button>

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full max-w-[300px]">
          <h1 className="text-2xl font-bold text-gray-900 truncate">Order History</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-full mx-auto">
        {error && (
          <div className="text-sm text-red-500 text-center mb-4" role="alert">
            {error}
          </div>
        )}
        {isLoading ? (
          <p className="text-gray-600 text-center text-base">Loading...</p>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Your Order History is Empty</h3>
            <p className="text-gray-600 mb-6 max-w-xs mx-auto text-base">
              You haven't placed any orders yet. When you do, they'll appear here.
            </p>
            <button
              onClick={() => navigate('/menu')}
              className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium shadow-sm hover:shadow-md text-base"
            >
              Start Ordering
            </button>
          </motion.div>
        ) : (
          <div className="bg-white p-4 rounded-lg shadow-md overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">
                    Order ID
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">
                    Table No
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">
                    Total
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">
                    Status
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">
                    Date
                  </th>
                  <th className="px-3 py-2 text-left text-sm font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/order/${order.id}`)}
                  >
                    <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{order.id}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                      {order.table_no || '-'}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                      ₹{order.total.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                      {order.status}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent row click navigation
                          handleViewBill(order);
                        }}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium shadow-sm text-sm"
                      >
                        View Bill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <BottomNav />
    </motion.div>
  );
};

export default OrderHistory;
