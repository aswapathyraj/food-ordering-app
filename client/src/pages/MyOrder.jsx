import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BASE_URL } from '../config';

const MyOrder = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const userId = localStorage.getItem('userId');
        console.log('Fetching order:', { orderId: id, userId });
        if (!userId) {
          setError('Please log in to view order details');
          toast.error('Please log in to view order details');
          navigate('/login');
          return;
        }
        const response = await axios.get(`${BASE_URL}/api/orders/${id}`, {
          headers: { 'x-user-id': userId },
        });
        console.log('Order fetched:', response.data);
        setOrder(response.data);
      } catch (err) {
        const errorMessage = err.response?.data?.error || 'Failed to fetch order';
        setError(errorMessage);
        toast.error(errorMessage);
        console.error('Order fetch error:', err.response?.data || err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrder();
  }, [id, navigate]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    const userId = localStorage.getItem('userId');
    console.log('Attempting to cancel order:', { orderId: id, userId });

    if (!userId) {
      setError('Please log in to cancel the order');
      toast.error('Please log in to cancel the order');
      navigate('/login');
      return;
    }

    setIsCancelling(true);
    setError('');

    try {
      const response = await axios.put(
        `${BASE_URL}/api/orders/${id}/cancel`,
        {},
        {
          headers: { 'x-user-id': userId },
        }
      );
      console.log('Cancel response:', response.data);
      setOrder(response.data);
      toast.success('Order cancelled successfully');
      setTimeout(() => navigate('/order-history'), 2000); // Redirect after 2 seconds
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to cancel order';
      console.error('Cancel order error:', err.response?.data || err.message);
      setError(
        errorMessage.includes('pending or processing')
          ? 'This order cannot be cancelled as it is not pending or processing.'
          : errorMessage.includes('unauthorized')
          ? 'You are not authorized to cancel this order.'
          : errorMessage.includes('paid online')
          ? 'Cannot cancel paid online orders.'
          : errorMessage
      );
      toast.error(errorMessage);
    } finally {
      setIsCancelling(false);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  // Define cancellable statuses based on backend logic
  const cancellableStatuses = ['Pending', 'Processing'];

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold">Order #{id}</h2>
          <button
            onClick={() => navigate('/order-history')}
            className="text-gray-600 hover:text-red-500 flex items-center"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Orders
          </button>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          {error && (
            <div
              className="text-sm text-red-500 text-center mb-4 bg-red-100 p-3 rounded relative"
              role="alert"
            >
              {error}
              <button
                onClick={() => setError('')}
                className="absolute top-1 right-2 text-red-500 hover:text-red-700"
              >
                &times;
              </button>
            </div>
          )}
          {isLoading ? (
            <p className="text-gray-600 text-center">Loading...</p>
          ) : !order ? (
            <p className="text-gray-600 text-center">Order not found</p>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Table: {order.table_no}</p>
                  <p className="text-sm text-gray-600">Status: {order.status}</p>
                  <p className="text-sm text-gray-600">Date: {formatDate(order.created_at)}</p>
                  <p className="text-sm text-gray-600">Payment Method: {order.payment_method}</p>
                  <p className="text-sm text-gray-600">Payment Status: {order.payment_status}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-gray-900">Total: ₹{order.total.toFixed(2)}</p>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Items</h3>
              <ul className="space-y-2">
                {order.items.map((item, index) => (
                  <li key={index} className="flex justify-between text-sm">
                    <span>{item.name} x {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              {cancellableStatuses.includes(order.status) && (
                <div className="mt-4">
                  <button
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                    aria-disabled={isCancelling}
                    aria-label="Cancel order"
                    className={`bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 ${
                      isCancelling ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {isCancelling ? 'Cancelling...' : 'Cancel Order'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOrder;