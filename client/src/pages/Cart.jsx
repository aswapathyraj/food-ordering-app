import { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { trashOutline } from 'ionicons/icons';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { CartContext } from '../context/CartContext';
import BottomNav from '../components/BottomNav';
import { BASE_URL } from '../config';

const CartSection = ({ cart, updateCart, clearCart }) => {
  const navigate = useNavigate();

  const subtotal = Object.values(cart).reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (Object.values(cart).length === 0) {
      console.log('Cart is empty, cannot proceed to checkout');
      return;
    }
    console.log('Navigating to checkout with cart:', cart);
    navigate('/checkout', { state: { cart, subtotal, tax, total } }); // Removed clearCart from state
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 bg-gray-100 min-h-screen flex flex-col pb-20 sm:pb-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8 relative">
        <button
          onClick={() => navigate('/menu')}
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow z-10"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          <span className="text-gray-700 font-medium hidden md:inline">Back</span>
        </button>

        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center w-full max-w-[400px]">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 truncate">Cart</h1>
        </div>
      </div>

      {Object.values(cart).length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-28"
        >
          <h3 className="text-2xl font-semibold text-gray-800 mb-4">Your Cart is Empty</h3>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            You haven't added any items to your cart yet. When you do, you'll see them here along with your total.
          </p>
          <button
            onClick={() => navigate('/menu')}
            className="px-8 py-3.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium shadow-sm hover:shadow-md"
          >
            Start Ordering
          </button>
        </motion.div>
      ) : (
        <>
          {/* Cart Items */}
          <div className="space-y-4 mb-6">
            {Object.values(cart).map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between"
              >
                <div className="flex items-center gap-4 flex-1">
                  <img
                    src={item.image_base64 || 'https://picsum.photos/200/150'}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-lg"
                    onError={(e) => (e.target.src = 'https://picsum.photos/200/150')}
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{item.name}</h3>
                    <p className="text-gray-800 font-semibold">
                      ₹{parseFloat(item.price).toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 ml-4">
                  <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1">
                    <button
                      className="text-gray-600 hover:text-gray-800 disabled:opacity-50"
                      onClick={() => updateCart(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-gray-800">{item.quantity}</span>
                    <button
                      className="text-gray-600 hover:text-gray-800"
                      onClick={() => updateCart(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-gray-400 hover:text-red-500 p-2"
                    onClick={() => updateCart(item.id, 0)}
                  >
                    <IonIcon icon={trashOutline} className="text-xl" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal ({Object.values(cart).length} items)</span>
                <span className="font-medium">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span className="font-medium">₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-4">
                <span className="font-semibold text-lg">Total</span>
                <span className="font-semibold text-lg">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full bg-red-500 text-white py-4 rounded-xl hover:bg-red-600 transition-colors font-medium shadow-lg"
          >
            Proceed to Checkout
          </button>
        </>
      )}
      <BottomNav />
    </motion.div>
  );
};

const CheckoutSection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { clearCart } = useContext(CartContext); // Access clearCart from CartContext
  const { cart, subtotal, tax, total } = location.state || {};
  const [error, setError] = useState('');
  const [inputTableNumber, setInputTableNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [showBill, setShowBill] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  const handleConfirmOrder = async () => {
    if (!cart || Object.values(cart).length === 0) {
      setError('Cart is empty');
      return;
    }
    if (!inputTableNumber || isNaN(parseInt(inputTableNumber)) || parseInt(inputTableNumber) <= 0) {
      setError('Please enter a valid table number');
      return;
    }
    if (!['cash', 'online'].includes(paymentMethod)) {
      setError('Please select a valid payment method');
      return;
    }

    if (paymentMethod === 'online') {
      setShowPaymentGateway(true);
      return;
    }

    try {
      const userId = localStorage.getItem('userId');
      const items = Object.values(cart).map(item => ({
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: item.quantity,
        image_base64: item.image_base64,
      }));
      const response = await axios.post(`${BASE_URL}/api/orders`, {
        table_id: parseInt(inputTableNumber),
        user_id: userId ? parseInt(userId) : null,
        items,
        total,
        payment_method: 'cash',
        payment_status: 'not_paid',
      }, {
        headers: userId ? { 'x-user-id': userId } : {},
      });
      setOrderDetails({
        ...response.data,
        items: response.data.items,
        subtotal,
        tax,
        total,
      });
      clearCart();
      setError('');
      setShowBill(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
      console.error('Place order error:', err.response || err);
    }
  };

  if (showPaymentGateway) {
    return (
      <PaymentGateway
        cart={cart}
        subtotal={subtotal}
        tax={tax}
        total={total}
        tableNumber={inputTableNumber}
        clearCart={clearCart}
        onBack={() => setShowPaymentGateway(false)}
        onSuccess={(transactionDetails) => {
          setShowPaymentGateway(false);
          setOrderDetails({
            ...transactionDetails.order,
            items: transactionDetails.order.items,
            subtotal,
            tax,
            total,
            transaction_id: transactionDetails.transaction_id,
            transaction_date: transactionDetails.transaction_date,
          });
          setShowBill(true);
        }}
      />
    );
  }

  if (showBill) {
    return (
      <Bill
        orderDetails={orderDetails}
        onBack={() => navigate('/menu')}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 bg-gray-100 min-h-screen flex flex-col pb-20 sm:pb-24"
    >
      <div className="flex items-center mb-8">
        <button
          onClick={() => navigate('/cart', { state: { cart, subtotal, tax, total } })} // Removed clearCart from state
          className="flex items-center gap-2 px-4 py-3 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          <span className="text-gray-700 font-medium">Back</span>
        </button>
      </div>
      <div className="max-w-2xl mx-auto w-full space-y-6">
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md">
            {error}
          </div>
        )}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold mb-4">Checkout</h2>
          <p className="text-gray-600 mb-4">Please confirm your order details and select a payment method.</p>
          <div className="mb-4">
            <label htmlFor="tableNumber" className="block text-gray-700 font-medium mb-2">
              Table Number
            </label>
            <input
              id="tableNumber"
              type="number"
              value={inputTableNumber}
              onChange={(e) => setInputTableNumber(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Enter your table number"
              min="1"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-medium mb-2">Payment Method</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={paymentMethod === 'cash'}
                  onChange={() => setPaymentMethod('cash')}
                  className="form-radio text-red-500"
                />
                <span>Cash</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="online"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                  className="form-radio text-red-500"
                />
                <span>Online Payment</span>
              </label>
            </div>
          </div>
          <div className="space-y-2">
            {cart && Object.values(cart).map(item => (
              <div key={item.id} className="flex justify-between text-gray-800">
                <span>{item.name} (x{item.quantity})</span>
                <span>₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">₹{subtotal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span className="font-medium">₹{tax?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t pt-4">
              <span className="font-semibold text-lg">Total</span>
              <span className="font-semibold text-lg">₹{total?.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <button
          onClick={handleConfirmOrder}
          className="w-full bg-red-500 text-white py-4 rounded-xl hover:bg-red-600 transition-colors font-medium shadow-lg"
        >
          Confirm Order
        </button>
      </div>
      <BottomNav />
    </motion.div>
  );
};

const PaymentGateway = ({ cart, subtotal, tax, total, tableNumber, clearCart, onBack, onSuccess }) => {
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [error, setError] = useState('');
  const userId = localStorage.getItem('userId');

  const handlePayment = async () => {
    if (!cardDetails.cardNumber || !cardDetails.expiry || !cardDetails.cvv) {
      setError('Please fill in all card details');
      return;
    }
    try {
      const items = Object.values(cart).map(item => ({
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: item.quantity,
        image_base64: item.image_base64,
      }));
      const transactionId = `TXN_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      const transactionDate = new Date().toISOString();
      const response = await axios.post(`${BASE_URL}/api/orders`, {
        table_id: parseInt(tableNumber),
        user_id: userId ? parseInt(userId) : null,
        items,
        total,
        payment_method: 'online',
        payment_status: 'paid',
        transaction_id: transactionId,
        transaction_date: transactionDate,
      }, {
        headers: userId ? { 'x-user-id': userId } : {},
      });
      clearCart();
      setError('');
      onSuccess({
        order: response.data,
        transaction_id: transactionId,
        transaction_date: transactionDate,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed');
      console.error('Payment error:', err.response || err);
    }
  };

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
          <span className="text-gray-700 font-medium">Back</span>
        </button>
      </div>
      <div className="max-w-2xl mx-auto w-full space-y-6">
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md">
            {error}
          </div>
        )}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold mb-4">Payment Gateway</h2>
          <p className="text-gray-600 mb-4">Enter your card details to complete the payment.</p>
          <div className="space-y-4">
            <div>
              <label htmlFor="cardNumber" className="block text-gray-700 font-medium mb-2">
                Card Number
              </label>
              <input
                id="cardNumber"
                type="text"
                value={cardDetails.cardNumber}
                onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="1234 5678 9012 3456"
                maxLength="19"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label htmlFor="expiry" className="block text-gray-700 font-medium mb-2">
                  Expiry Date
                </label>
                <input
                  id="expiry"
                  type="text"
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="MM/YY"
                  maxLength="5"
                />
              </div>
              <div className="flex-1">
                <label htmlFor="cvv" className="block text-gray-700 font-medium mb-2">
                  CVV
                </label>
                <input
                  id="cvv"
                  type="text"
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="123"
                  maxLength="3"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">₹{subtotal?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span className="font-medium">₹{tax?.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t pt-4">
              <span className="font-semibold text-lg">Total</span>
              <span className="font-semibold text-lg">₹{total?.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <button
          onClick={handlePayment}
          className="w-full bg-red-500 text-white py-4 rounded-xl hover:bg-red-600 transition-colors font-medium shadow-lg"
        >
          Pay Now
        </button>
      </div>
      <BottomNav />
    </motion.div>
  );
};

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
          <span className="text-gray-700 font-medium">Back to Menu</span>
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
              <span className="font-medium">{orderDetails.table_no}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Order Date</span>
              <span className="font-medium">{new Date(orderDetails.timestamp).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Payment Method</span>
              <span className="font-medium">{orderDetails.payment_method.charAt(0).toUpperCase() + orderDetails.payment_method.slice(1)}</span>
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
                  <span className="font-medium">{orderDetails.transaction_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction Date</span>
                  <span className="font-medium">{new Date(orderDetails.transaction_date).toLocaleString()}</span>
                </div>
              </>
            )}
          </div>
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Order Details</h3>
            {orderDetails.items.map(item => (
              <div key={item.id} className="flex justify-between text-gray-800 mb-2">
                <span>{item.name} (x{item.quantity})</span>
                <span>₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-medium">₹{orderDetails.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tax</span>
              <span className="font-medium">₹{orderDetails.tax.toFixed(2)}</span>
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

function Cart() {
  const { cartItems, addToCart, removeFromCart, clearCart } = useContext(CartContext);

  const cart = cartItems.reduce((acc, item, index) => {
    if (!acc[item.id]) {
      acc[item.id] = { ...item, quantity: 0, index };
    }
    acc[item.id].quantity += 1;
    return acc;
  }, {});

  const updateCart = (id, quantity) => {
    if (quantity <= 0) {
      const indices = cartItems
        .map((item, idx) => (item.id === id ? idx : null))
        .filter(idx => idx !== null)
        .sort((a, b) => b - a);
      indices.forEach(idx => removeFromCart(idx));
    } else {
      const currentItem = cart[id];
      const currentQuantity = currentItem.quantity;
      if (quantity > currentQuantity) {
        for (let i = 0; i < quantity - currentQuantity; i++) {
          addToCart(currentItem);
        }
      } else if (quantity < currentQuantity) {
        let toRemove = currentQuantity - quantity;
        const indices = cartItems
          .map((item, idx) => (item.id === id ? idx : null))
          .filter(idx => idx !== null)
          .sort((a, b) => b - a);
        for (let i = 0; i < toRemove && indices.length > 0; i++) {
          removeFromCart(indices.shift());
        }
      }
    }
  };

  return (
    <CartSection
      cart={cart}
      updateCart={updateCart}
      clearCart={clearCart}
    />
  );
}

export default Cart;
export { CheckoutSection };