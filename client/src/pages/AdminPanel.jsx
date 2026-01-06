import { useState, useEffect, useContext, useMemo } from 'react';
import { IonIcon } from '@ionic/react';
import { restaurantOutline, peopleOutline, listOutline, addOutline, trashOutline, pencilOutline, menuOutline, logOutOutline, chevronDownOutline, chevronUpOutline, imageOutline, qrCodeOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import QRCode from 'qrcode';
import { CartContext } from '../context/CartContext';
import { FavoritesContext } from '../context/FavoritesContext';
import { BASE_URL, HOST_URL } from '../config';
import { useReactTable, getCoreRowModel, getPaginationRowModel, getFilteredRowModel, flexRender } from '@tanstack/react-table';

export default function AdminPanel({ onLogout }) {
  const [activeTab, setActiveTab] = useState('menu');
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [banners, setBanners] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [newItem, setNewItem] = useState({
    name: '',
    description: '',
    price: '',
    image: null,
    categoryId: '',
    is_hidden: false,
  });
  const [newBanner, setNewBanner] = useState({
    title: '',
    description: '',
    image: null,
    link: '',
  });
  const [editingItem, setEditingItem] = useState(null);
  const [editingBanner, setEditingBanner] = useState(null);
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, itemId: null, categoryId: null, type: 'item' });
  const [loadingOrderId, setLoadingOrderId] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [dateFilter, setDateFilter] = useState({ startDate: '', endDate: '' });
  const userId = localStorage.getItem('userId');
  const { clearCart } = useContext(CartContext);
  const { clearFavorites } = useContext(FavoritesContext);

  useEffect(() => {
    const fetchCategories = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/api/categories`, {
      headers: { 'x-user-id': userId },
    });
    console.log('Categories fetched:', res.data); // Debug log
    setCategories(res.data);
    if (res.data.length > 0 && !newItem.categoryId) {
      setNewItem((prev) => ({ ...prev, categoryId: res.data[0].id }));
    }
  } catch (err) {
    setError('Failed to fetch categories');
    console.error('Fetch categories error:', err.response || err);
  }
};

    const fetchMenu = async () => {
  try {
    const res = await axios.get(`${BASE_URL}/api/menu`, {
      headers: { 'x-user-id': userId },
    });
    console.log('Menu items fetched:', res.data); // Debug log
    setMenuItems(res.data);
  } catch (err) {
    setError('Failed to fetch menu');
    console.error('Fetch menu error:', err.response || err);
  }
};

    const fetchOrders = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/orders`, {
          headers: { 'x-user-id': userId },
        });
        setOrders(res.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch orders');
        console.error('Fetch orders error:', err.response || err);
      }
    };

    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/users`, {
          headers: { 'x-user-id': userId },
        });
        setUsers(res.data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch users');
        console.error('Fetch users error:', err.response || err);
      }
    };

    const fetchBanners = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/banners`);
        setBanners(res.data);
      } catch (err) {
        setError('Failed to fetch banners');
        console.error('Fetch banners error:', err.response || err);
      }
    };

    const generateQRCode = async () => {
      try {
        const baseUrl = `${HOST_URL}`;
        const qrCodeLink = `${baseUrl}`;
        const qrCodeDataUrl = await QRCode.toDataURL(qrCodeLink, {
          errorCorrectionLevel: 'H',
          type: 'image/png',
          margin: 2,
          scale: 10,
        });
        setQrCodeUrl(qrCodeDataUrl);
      } catch (err) {
        setError('Failed to generate QR code');
        console.error('QR code generation error:', err);
      }
    };

    if (userId) {
      fetchCategories();
      fetchMenu();
      fetchOrders();
      fetchBanners();
      fetchUsers();
      generateQRCode();
    } else {
      setError('Please log in as admin');
    }
  }, [userId]);

  const validateItem = (item) => {
    if (!item.name) return 'Item name is required';
    if (!item.price || isNaN(item.price) || item.price <= 0) return 'Valid price is required';
    if (!item.categoryId) return 'Category is required';
    return '';
  };

  const validateBanner = (banner) => {
    if (!banner.title) return 'Banner title is required';
    return '';
  };

  const validateCategory = (name) => {
    if (!name) return 'Category name is required';
    return '';
  };

  const handleImageUpload = (e, isEditing = false, isBanner = false) => {
    const file = e.target.files[0];
    if (file) {
      if (isBanner) {
        if (isEditing) {
          setEditingBanner({ ...editingBanner, image: file });
        } else {
          setNewBanner({ ...newBanner, image: file });
        }
      } else {
        if (isEditing) {
          setEditingItem({ ...editingItem, image: file });
        } else {
          setNewItem({ ...newItem, image: file });
        }
      }
    }
  };

  const handleAddCategory = async () => {
    if (!userId) {
      setError('Please log in as admin');
      return;
    }
    if (!newCategory) {
      setError('Category name is required');
      return;
    }
    try {
      const res = await axios.post(
        `${BASE_URL}/api/categories`,
        { name: newCategory, is_hidden: false },
        { headers: { 'x-user-id': userId } }
      );
      setCategories([...categories, res.data]);
      setNewCategory('');
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add category');
      console.error('Add category error:', err.response || err);
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory({ id: category.id, name: category.name, is_hidden: category.is_hidden || false });
    setError('');
  };

  const handleUpdateCategory = async () => {
    if (!userId || !editingCategory) {
      setError('Please log in as admin');
      return;
    }
    const validationError = validateCategory(editingCategory.name);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      const res = await axios.put(
        `${BASE_URL}/api/categories/${editingCategory.id}`,
        { name: editingCategory.name, is_hidden: editingCategory.is_hidden },
        { headers: { 'x-user-id': userId } }
      );
      setCategories(categories.map(cat =>
        cat.id === res.data.id ? res.data : cat
      ));
      const menuRes = await axios.get(`${BASE_URL}/api/menu`);
      setMenuItems(menuRes.data);
      setEditingCategory(null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update category');
      console.error('Update category error:', err.response || err);
    }
  };

const handleToggleCategoryVisibility = async (categoryId, is_hidden, categoryName) => {
  if (!userId) {
    setError('Please log in as admin');
    return;
  }
  try {
    const res = await axios.put(
      `${BASE_URL}/api/categories/${categoryId}`,
      { name: categoryName, is_hidden: !is_hidden },
      { headers: { 'x-user-id': userId } }
    );
    setCategories(categories.map(cat =>
      cat.id === categoryId ? { ...cat, is_hidden: res.data.is_hidden } : cat
    ));
    setError('');
  } catch (err) {
    setError(err.response?.data?.error || 'Failed to toggle category visibility');
    console.error('Toggle category visibility error:', err.response || err);
  }
};

  const handleAddItem = async () => {
    if (!userId) {
      setError('Please log in as admin');
      return;
    }
    const price = parseFloat(newItem.price);
    const itemToAdd = { ...newItem, price, category_id: newItem.categoryId, is_hidden: newItem.is_hidden };
    const validationError = validateItem(itemToAdd);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', itemToAdd.name);
      formData.append('description', itemToAdd.description);
      formData.append('price', itemToAdd.price);
      formData.append('category_id', itemToAdd.categoryId);
      formData.append('is_hidden', itemToAdd.is_hidden);
      if (itemToAdd.image) formData.append('image', itemToAdd.image);

      const res = await axios.post(`${BASE_URL}/api/menu`, formData, {
        headers: { 'x-user-id': userId },
      });
      setMenuItems([...menuItems, { ...res.data, category: categories.find(cat => cat.id === parseInt(res.data.category_id))?.name || 'Others' }]);
      setNewItem({ name: '', description: '', price: '', image: null, categoryId: categories[0]?.id || '', is_hidden: false });
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add item');
      console.error('Add item error:', err.response || err);
    }
  };

  const handleEditItem = (item) => {
    setEditingItem({
      id: item.id,
      name: item.name,
      description: item.description || '',
      price: item.price.toString(),
      categoryId: categories.find(cat => cat.name === item.category)?.id || '',
      image: null,
      is_hidden: item.is_hidden || false,
    });
    setError('');
  };

  const handleUpdateItem = async () => {
    if (!userId || !editingItem) {
      setError('Please log in as admin');
      return;
    }
    const price = parseFloat(editingItem.price);
    const itemToUpdate = { ...editingItem, price, category_id: editingItem.categoryId, is_hidden: editingItem.is_hidden };
    const validationError = validateItem(itemToUpdate);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', itemToUpdate.name);
      formData.append('description', itemToUpdate.description);
      formData.append('price', itemToUpdate.price);
      formData.append('category_id', itemToUpdate.categoryId);
      formData.append('is_hidden', itemToUpdate.is_hidden);
      if (itemToUpdate.image) formData.append('image', itemToUpdate.image);

      const res = await axios.put(`${BASE_URL}/api/menu/${itemToUpdate.id}`, formData, {
        headers: { 'x-user-id': userId },
      });
      setMenuItems(menuItems.map(item =>
        item.id === res.data.id ? { ...res.data, category: categories.find(cat => cat.id === parseInt(res.data.category_id))?.name || 'Others' } : item
      ));
      setEditingItem(null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update item');
      console.error('Update item error:', err.response || err);
    }
  };

const handleToggleItemVisibility = async (itemId, is_hidden, itemName, price, categoryId, description) => {
  if (!userId) {
    setError('Please log in as admin');
    return;
  }
  try {
    const res = await axios.put(
      `${BASE_URL}/api/menu/${itemId}`,
      {
        name: itemName,
        description: description || '', // Include description
        price: price,
        category_id: categoryId,
        is_hidden: !is_hidden,
      },
      { headers: { 'x-user-id': userId } }
    );
    setMenuItems(menuItems.map(item =>
      item.id === itemId
        ? { ...item, ...res.data, category: categories.find(cat => cat.id === parseInt(res.data.category_id))?.name || 'Others' }
        : item
    ));
    setError('');
  } catch (err) {
    setError(err.response?.data?.error || 'Failed to toggle item visibility');
    console.error('Toggle item visibility error:', err.response || err);
  }
};

  const handleAddBanner = async () => {
    if (!userId) {
      setError('Please log in as admin');
      return;
    }
    const bannerToAdd = { ...newBanner };
    const validationError = validateBanner(bannerToAdd);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', bannerToAdd.title);
      formData.append('description', bannerToAdd.description);
      formData.append('discount', bannerToAdd.link);
      if (bannerToAdd.image) formData.append('image', bannerToAdd.image);

      const res = await axios.post(`${BASE_URL}/api/banners`, formData, {
        headers: { 'x-user-id': userId },
      });
      setBanners([...banners, res.data]);
      setNewBanner({ title: '', description: '', image: null, link: '' });
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add banner');
      console.error('Add banner error:', err.response || err);
    }
  };

  const handleEditBanner = (banner) => {
    setEditingBanner({
      id: banner.id,
      title: banner.title,
      description: banner.description || '',
      link: banner.discount || '',
      image: null,
    });
    setError('');
  };

  const handleUpdateBanner = async () => {
    if (!userId || !editingBanner) {
      setError('Please log in as admin');
      return;
    }
    const validationError = validateBanner(editingBanner);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', editingBanner.title);
      formData.append('description', editingBanner.description);
      formData.append('discount', editingBanner.link);
      if (editingBanner.image) formData.append('image', editingBanner.image);

      const res = await axios.put(`${BASE_URL}/api/banners/${editingBanner.id}`, formData, {
        headers: { 'x-user-id': userId },
      });
      setBanners(banners.map(banner =>
        banner.id === res.data.id ? res.data : banner
      ));
      setEditingBanner(null);
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update banner');
      console.error('Update banner error:', err.response || err);
    }
  };

  const handleDelete = async (id, type, categoryId = null) => {
    if (!userId) {
      setError('Please log in as admin');
      return;
    }
    try {
      if (type === 'item') {
        await axios.delete(`${BASE_URL}/api/menu/${id}`, {
          headers: { 'x-user-id': userId },
        });
        setMenuItems(menuItems.filter(item => item.id !== id));
      } else if (type === 'banner') {
        await axios.delete(`${BASE_URL}/api/banners/${id}`, {
          headers: { 'x-user-id': userId },
        });
        setBanners(banners.filter(banner => banner.id !== id));
      } else if (type === 'category') {
        await axios.delete(`${BASE_URL}/api/categories/${id}`, {
          headers: { 'x-user-id': userId },
        });
        setCategories(categories.filter(cat => cat.id !== id));
        const menuRes = await axios.get(`${BASE_URL}/api/menu`);
        setMenuItems(menuRes.data);
      } else if (type === 'user') {
        await axios.delete(`${BASE_URL}/api/users/${id}`, {
          headers: { 'x-user-id': userId },
        });
        setUsers(users.filter(user => user.id !== id));
        const ordersRes = await axios.get(`${BASE_URL}/api/orders`, {
          headers: { 'x-user-id': userId },
        });
        setOrders(ordersRes.data);
      }
      setDeleteModal({ show: false, itemId: null, categoryId: null, type: 'item' });
      setError('');
    } catch (err) {
      setError(err.response?.data?.error || `Failed to delete ${type}`);
      console.error(`Delete ${type} error:`, err.response || err);
      setDeleteModal({ show: false, itemId: null, categoryId: null, type: 'item' });
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    if (!userId) {
      setError('Please log in as admin');
      return;
    }
    const validStatuses = ['Pending', 'Processing', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      setError('Invalid order status');
      return;
    }
    setLoadingOrderId(orderId);
    try {
      const res = await axios.put(
        `${BASE_URL}/api/orders/${orderId}`,
        { status },
        { headers: { 'x-user-id': userId } }
      );
      setOrders(orders.map(order =>
        order.id === orderId ? { ...order, status: res.data.status } : order
      ));
      setError('');
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to update order status';
      setError(errorMsg);
      console.error('Update order status error:', {
        orderId,
        status,
        response: err.response,
        message: err.message,
      });
    } finally {
      setLoadingOrderId(null);
    }
  };

  const handleUpdatePaymentStatus = async (orderId, payment_status) => {
    if (!userId) {
      setError('Please log in as admin');
      return;
    }
    const validPaymentStatuses = ['paid', 'not_paid'];
    if (!validPaymentStatuses.includes(payment_status)) {
      setError('Invalid payment status');
      return;
    }
    setLoadingOrderId(orderId);
    try {
      const res = await axios.put(
        `${BASE_URL}/api/orders/${orderId}`,
        { payment_status },
        { headers: { 'x-user-id': userId } }
      );
      setOrders(orders.map(order =>
        order.id === orderId ? { ...order, payment_status: res.data.payment_status } : order
      ));
      setError('');
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to update payment status';
      setError(errorMsg);
      console.error('Update payment status error:', {
        orderId,
        payment_status,
        response: err.response,
        message: err.message,
      });
    } finally {
      setLoadingOrderId(null);
    }
  };

  const handleLogout = async () => {
    try {
      clearCart();
      clearFavorites();
      localStorage.removeItem('userId');
      localStorage.removeItem(`cart_${userId}`);
      localStorage.removeItem(`favorites_${userId}`);
      localStorage.removeItem('role');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userPhone');
      if (onLogout) {
        await onLogout();
        window.location.href = '/login';
      } else {
        window.location.href = '/login';
      }
    } catch (err) {
      setError('Failed to log out');
      console.error('Logout error:', err.response || err);
    }
  };

  const handleDownloadQRCode = async (format) => {
    try {
      const baseUrl = `${HOST_URL}`;
      const qrCodeLink = `${baseUrl}`;
      if (format === 'svg') {
        const qrCodeSvg = await QRCode.toString(qrCodeLink, {
          type: 'svg',
          errorCorrectionLevel: 'H',
          margin: 2,
        });
        const blob = new Blob([qrCodeSvg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'qrcode.svg';
        a.click();
        URL.revokeObjectURL(url);
      } else if (format === 'png') {
        const a = document.createElement('a');
        a.href = qrCodeUrl;
        a.download = 'qrcode.png';
        a.click();
      }
    } catch (err) {
      setError('Failed to download QR code');
      console.error('QR code download error:', err);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId);
  };

const groupedMenu = menuItems.reduce((acc, item) => {
  const categoryId = item.category_id || 'others';
  const category = categories.find(cat => cat.id === categoryId) || {
    id: `others-${categoryId}`,
    name: item.category || 'Others',
    is_hidden: false,
  };
  if (!acc[category.id]) {
    acc[category.id] = { id: category.id, name: category.name, is_hidden: category.is_hidden, items: [] };
  }
  acc[category.id].items.push(item);
  return acc;
}, {});

  // TanStack Table setup for orders
  const columns = useMemo(
    () => [
      {
        header: 'Order ID',
        accessorKey: 'id',
        cell: ({ row }) => <span>#{row.original.id}</span>,
      },
      {
        header: 'User',
        accessorKey: 'username',
        cell: ({ row }) => <span>{row.original.username || 'Guest'}</span>,
      },
      {
        header: 'Table No',
        accessorKey: 'table_no',
        cell: ({ row }) => <span>{row.original.table_no || '-'}</span>,
      },
      {
        header: 'Items',
        accessorKey: 'items',
        cell: ({ row }) => <span>{row.original.items.map(item => item.name).join(', ')}</span>,
      },
      {
        header: 'Total',
        accessorKey: 'total',
        cell: ({ row }) => <span>₹{row.original.total.toFixed(2)}</span>,
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => (
          <div className="flex items-center">
            <select
              value={row.original.status}
              onChange={(e) => handleUpdateOrderStatus(row.original.id, e.target.value)}
              className="p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm disabled:opacity-50"
              disabled={loadingOrderId === row.original.id}
            >
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            {loadingOrderId === row.original.id && (
              <span className="ml-2 text-gray-600 text-sm">Updating...</span>
            )}
          </div>
        ),
      },
      {
        header: 'Payment Status',
        accessorKey: 'payment_status',
        cell: ({ row }) => (
          <div className="flex items-center">
            <select
              value={row.original.payment_status}
              onChange={(e) => handleUpdatePaymentStatus(row.original.id, e.target.value)}
              className="p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm disabled:opacity-50"
              disabled={loadingOrderId === row.original.id || row.original.payment_method === 'online'}
            >
              <option value="not_paid">Not Paid</option>
              <option value="paid">Paid</option>
            </select>
            {loadingOrderId === row.original.id && (
              <span className="ml-2 text-gray-600 text-sm">Updating...</span>
            )}
          </div>
        ),
      },
      {
        header: 'Date',
        accessorKey: 'created_at',
        cell: ({ row }) => <span>{new Date(row.original.created_at).toLocaleDateString()}</span>,
      },
    ],
    [loadingOrderId]
  );

  // Date filter function
  const filterByDate = (row, columnId, filterValue) => {
    if (!filterValue.startDate && !filterValue.endDate) return true;
    const orderDate = new Date(row.original.created_at);
    const startDate = filterValue.startDate ? new Date(filterValue.startDate) : null;
    const endDate = filterValue.endDate ? new Date(filterValue.endDate) : null;

    // Ensure dates are at the start/end of the day for comparison
    if (startDate) startDate.setHours(0, 0, 0, 0);
    if (endDate) {
      endDate.setHours(23, 59, 59, 999);
    }

    if (startDate && endDate) {
      return orderDate >= startDate && orderDate <= endDate;
    } else if (startDate) {
      return orderDate >= startDate;
    } else if (endDate) {
      return orderDate <= endDate;
    }
    return true;
  };

  const table = useReactTable({
    data: orders,
    columns,
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 10,
      },
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: filterByDate,
    state: {
      globalFilter: dateFilter,
    },
    onGlobalFilterChange: setDateFilter,
  });

  const { pageIndex, pageSize } = table.getState().pagination;

  return (
    <div className="min-h-screen bg-white flex font-sans py-6 px-4 sm:px-6 lg:px-8">
      <div className={`fixed inset-y-0 left-0 w-64 bg-white shadow-sm transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out z-50`}>
        <div className="p-6 flex items-center space-x-2">
          <svg className="w-8 h-8 text-red-500" viewBox="0 0 24 24" fill="none" aria-label="Foodie Haven Logo">
            <path d="M12 2L22 12L12 22L2 12Z" stroke="currentColor" strokeWidth="2"/>
            <circle cx="12" cy="12" r="4" fill="currentColor"/>
          </svg>
          <h1 className="text-xl font-bold text-gray-900">Digi Dine</h1>
        </div>
        <nav className="mt-4">
          <button
            className={`w-full flex items-center px-6 py-2 text-left ${activeTab === 'menu' ? 'bg-red-50 text-red-500' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('menu')}
          >
            <IonIcon icon={restaurantOutline} className="mr-2 text-lg" />
            Menu Management
          </button>
          <button
            className={`w-full flex items-center px-6 py-2 text-left ${activeTab === 'orders' ? 'bg-red-50 text-red-500' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('orders')}
          >
            <IonIcon icon={listOutline} className="mr-2 text-lg" />
            Orders
          </button>
          <button
            className={`w-full flex items-center px-6 py-2 text-left ${activeTab === 'users' ? 'bg-red-50 text-red-500' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('users')}
          >
            <IonIcon icon={peopleOutline} className="mr-2 text-lg" />
            Users
          </button>
          <button
            className={`w-full flex items-center px-6 py-2 text-left ${activeTab === 'banners' ? 'bg-red-50 text-red-500' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('banners')}
          >
            <IonIcon icon={imageOutline} className="mr-2 text-lg" />
            Banners
          </button>
          <button
            className={`w-full flex items-center px-6 py-2 text-left ${activeTab === 'qr-code' ? 'bg-red-50 text-red-500' : 'text-gray-700 hover:bg-gray-50'}`}
            onClick={() => setActiveTab('qr-code')}
          >
            <IonIcon icon={qrCodeOutline} className="mr-2 text-lg" />
            QR Code
          </button>
        </nav>
      </div>

      <div className="flex-1 md:ml-64">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center">
            <button
              className="md:hidden mr-3 text-gray-600"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
              <IonIcon icon={menuOutline} className="text-xl" />
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              {activeTab === 'qr-code' ? 'QR Code Generator' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleLogout}
              className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium flex items-center"
            >
              <IonIcon icon={logOutOutline} className="mr-2" />
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {activeTab === 'qr-code' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white border border-gray-200 rounded-xl p-6 max-w-md"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Generate QR Code</h2>
            <p className="text-sm text-gray-600 mb-4">
              This QR code links to the intro page and is used for all tables. Customers will enter their table number during checkout.
            </p>
            {qrCodeUrl && (
              <div className="mb-4">
                <img
                  src={qrCodeUrl}
                  alt="QR Code for Intro Page"
                  className="w-48 h-48 mx-auto"
                />
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => handleDownloadQRCode('svg')}
                className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
              >
                Download SVG
              </button>
              <button
                onClick={() => handleDownloadQRCode('png')}
                className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
              >
                Download PNG
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Use SVG for high-quality printing or PNG for general use.
            </p>
          </motion.div>
        )}

        {activeTab === 'banners' && (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl p-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">{editingBanner ? 'Edit Banner' : 'Add New Banner'}</h2>
              <div className="grid grid-cols-1 gap-4 max-w-md">
                <input
                  type="text"
                  placeholder="Banner Title"
                  value={editingBanner ? editingBanner.title : newBanner.title}
                  onChange={(e) => editingBanner
                    ? setEditingBanner({ ...editingBanner, title: e.target.value })
                    : setNewBanner({ ...newBanner, title: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={editingBanner ? editingBanner.description : newBanner.description}
                  onChange={(e) => editingBanner
                    ? setEditingBanner({ ...editingBanner, description: e.target.value })
                    : setNewBanner({ ...newBanner, description: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <input
                  type="text"
                  placeholder="Discount (optional)"
                  value={editingBanner ? editingBanner.link : newBanner.link}
                  onChange={(e) => editingBanner
                    ? setEditingBanner({ ...editingBanner, link: e.target.value })
                    : setNewBanner({ ...newBanner, link: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-600 font-medium">Upload Banner Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, !!editingBanner, true)}
                    className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                  {(editingBanner?.image || newBanner.image) && (
                    <img
                      src={editingBanner ? (editingBanner.image instanceof File ? URL.createObjectURL(editingBanner.image) : editingBanner.image) : (newBanner.image instanceof File ? URL.createObjectURL(newBanner.image) : newBanner.image)}
                      alt="Banner Preview"
                      className="w-40 h-20 object-cover rounded-lg mt-2"
                    />
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={editingBanner ? handleUpdateBanner : handleAddBanner}
                    className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                  >
                    <IonIcon icon={addOutline} className="mr-1" />
                    {editingBanner ? 'Update' : 'Add'}
                  </button>
                  {editingBanner && (
                    <button
                      onClick={() => setEditingBanner(null)}
                      className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <h2 className="p-4 bg-gray-50 text-gray-900 text-lg font-semibold">Banners</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-sm">
                      <th className="p-3 text-left">Title</th>
                      <th className="p-3 text-left">Description</th>
                      <th className="p-3 text-left">Discount</th>
                      <th className="p-3 text-left">Image</th>
                      <th className="p-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {banners.map(banner => (
                      <motion.tr
                        key={banner.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="p-3 text-sm">{banner.title}</td>
                        <td className="p-3 text-sm text-gray-600">{banner.description || '-'}</td>
                        <td className="p-3 text-sm">{banner.discount || '-'}</td>
                        <td className="p-3">
                          <img src={banner.image_base64 || 'https://picsum.photos/200'} alt={banner.title} className="w-20 h-10 object-cover rounded-lg" />
                        </td>
                        <td className="p-3 flex gap-2">
                          <button
                            onClick={() => handleEditBanner(banner)}
                            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            <IonIcon icon={pencilOutline} />
                          </button>
                          <button
                            onClick={() => setDeleteModal({ show: true, itemId: banner.id, type: 'banner' })}
                            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                          >
                            <IonIcon icon={trashOutline} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl p-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Add New Category</h2>
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Category Name"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="flex-1 p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <button
                  onClick={handleAddCategory}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium flex items-center"
                >
                  <IonIcon icon={addOutline} className="mr-1" />
                  Add
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden"
            >
              <h2 className="p-4 bg-gray-50 text-gray-900 text-lg font-semibold">Categories</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gray-50 text-gray-600 text-sm">
                      <th className="p-3 text-left">Name</th>
                      <th className="p-3 text-left">Visibility</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="p-4 text-center text-gray-600">
                          No categories available
                        </td>
                      </tr>
                    ) : (
                      categories.map(category => (
                        <motion.tr
                          key={category.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                        >
                          <td className="p-3 text-sm">
                            {editingCategory && editingCategory.id === category.id ? (
                              <div className="flex items-center gap-3">
                                <input
                                  type="text"
                                  value={editingCategory.name}
                                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                                />
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={editingCategory.is_hidden}
                                    onChange={(e) => setEditingCategory({ ...editingCategory, is_hidden: e.target.checked })}
                                    className="h-4 w-4 text-red-500 focus:ring-red-500 border-gray-300 rounded"
                                  />
                                  <label className="text-sm text-gray-600">Hidden</label>
                                </div>
                                <button
                                  onClick={handleUpdateCategory}
                                  className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                                >
                                  Update
                                </button>
                                <button
                                  onClick={() => setEditingCategory(null)}
                                  className="p-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <span className={category.is_hidden ? 'text-gray-400' : ''}>{category.name}</span>
                            )}
                          </td>
                          <td className="p-3 text-sm">
                            {category.is_hidden ? 'Hidden' : 'Visible'}
                          </td>
                          <td className="p-3 text-right">
                            {!(editingCategory && editingCategory.id === category.id) && (
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => handleEditCategory(category)}
                                  className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                                >
                                  <IonIcon icon={pencilOutline} />
                                </button>
                                <button
                                  onClick={() => handleToggleCategoryVisibility(category.id, category.is_hidden, category.name)}
                                  className="p-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                                >
                                  <IonIcon icon={category.is_hidden ? eyeOutline : eyeOffOutline} />
                                </button>
                                <button
                                  onClick={() => setDeleteModal({ show: true, itemId: category.id, type: 'category' })}
                                  className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                >
                                  <IonIcon icon={trashOutline} />
                                </button>
                              </div>
                            )}
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl p-6"
            >
              <h2 className="text-lg font-semibold text-gray-900 mb-4">{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
              <div className="grid grid-cols-1 gap-4 max-w-md">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={editingItem ? editingItem.name : newItem.name}
                  onChange={(e) => editingItem
                    ? setEditingItem({ ...editingItem, name: e.target.value })
                    : setNewItem({ ...newItem, name: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={editingItem ? editingItem.description : newItem.description}
                  onChange={(e) => editingItem
                    ? setEditingItem({ ...editingItem, description: e.target.value })
                    : setNewItem({ ...newItem, description: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={editingItem ? editingItem.price : newItem.price}
                  onChange={(e) => editingItem
                    ? setEditingItem({ ...editingItem, price: e.target.value })
                    : setNewItem({ ...newItem, price: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  min="0"
                  step="0.01"
                />
                <div className="flex flex-col gap-2">
                  <label className="text-sm text-gray-600 font-medium">Upload Image (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, !!editingItem)}
                    className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                  {(editingItem?.image || newItem.image || editingItem?.image_base64) && (
                    <img
                      src={
                        editingItem
                          ? (editingItem.image instanceof File ? URL.createObjectURL(editingItem.image) : editingItem.image_base64)
                          : (newItem.image instanceof File ? URL.createObjectURL(newItem.image) : newItem.image)
                      }
                      alt="Preview"
                      className="w-20 h-20 object-cover rounded-lg mt-2"
                    />
                  )}
                </div>
                <select
                  value={editingItem ? editingItem.categoryId : newItem.categoryId}
                  onChange={(e) => editingItem
                    ? setEditingItem({ ...editingItem, categoryId: e.target.value })
                    : setNewItem({ ...newItem, categoryId: e.target.value })}
                  className="p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                >
                  <option value="" disabled>Select Category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingItem ? editingItem.is_hidden : newItem.is_hidden}
                    onChange={(e) => editingItem
                      ? setEditingItem({ ...editingItem, is_hidden: e.target.checked })
                      : setNewItem({ ...newItem, is_hidden: e.target.checked })}
                    className="h-4 w-4 text-red-500 focus:ring-red-500 border-gray-300 rounded"
                  />
                  <label className="text-sm text-gray-600">Hide Item</label>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={editingItem ? handleUpdateItem : handleAddItem}
                    className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                  >
                    <IonIcon icon={addOutline} className="mr-1" />
                    {editingItem ? 'Update' : 'Add'}
                  </button>
                  {editingItem && (
                    <button
                      onClick={() => setEditingItem(null)}
                      className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            <AnimatePresence>
              {Object.values(groupedMenu).map(category => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => toggleCategory(category.id)}
                    className="w-full flex justify-between items-center p-4 bg-gray-50 text-gray-900 hover:bg-gray-100 transition-colors"
                  >
                    <h2 className={`text-lg font-semibold ${category.is_hidden ? 'text-gray-400' : ''}`}>
                      {category.name} {category.is_hidden && '(Hidden)'}
                    </h2>
                    <IonIcon icon={expandedCategory === category.id ? chevronUpOutline : chevronDownOutline} className="text-lg" />
                  </button>
                  <AnimatePresence>
                    {expandedCategory === category.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="overflow-x-auto">
                          <table className="min-w-full">
                            <thead>
                              <tr className="bg-gray-50 text-gray-600 text-sm">
                                <th className="p-3 text-left">Name</th>
                                <th className="p-3 text-left">Description</th>
                                <th className="p-3 text-left">Price</th>
                                <th className="p-3 text-left">Image</th>
                                <th className="p-3 text-left">Visibility</th>
                                <th className="p-3 text-left">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {category.items.map(item => (
                                <motion.tr
                                  key={item.id}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                                >
                                  <td className="p-3 text-sm">
                                    <span className={item.is_hidden ? 'text-gray-400' : ''}>
                                      {item.name} {item.is_hidden && '(Hidden)'}
                                    </span>
                                  </td>
                                  <td className="p-3 text-sm text-gray-600">{item.description || '-'}</td>
                                  <td className="p-3 text-sm">₹{item.price.toFixed(2)}</td>
                                  <td className="p-3">
                                    <img src={item.image_base64 || 'https://picsum.photos/200'} alt={item.name} className="w-10 h-10 object-cover rounded-lg" />
                                  </td>
                                  <td className="p-3 text-sm">
                                    {item.is_hidden ? 'Hidden' : 'Visible'}
                                  </td>
                                  <td className="p-3 flex gap-2">
                                    <button
                                      onClick={() => handleEditItem(item)}
                                      className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                                    >
                                      <IonIcon icon={pencilOutline} />
                                    </button>
                                    <button
                                      onClick={() => handleToggleItemVisibility(item.id, item.is_hidden, item.name, item.price, categories.find(cat => cat.name === item.category)?.id, item.description)}
                                      className="p-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                                    >
                                      <IonIcon icon={item.is_hidden ? eyeOutline : eyeOffOutline} />
                                    </button>
                                    <button
                                      onClick={() => setDeleteModal({ show: true, itemId: item.id, categoryId: category.id, type: 'item' })}
                                      className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                    >
                                      <IonIcon icon={trashOutline} />
                                    </button>
                                  </td>
                                </motion.tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Orders</h2>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl p-6"
            >
              <div className="flex flex-col sm:flex-row gap-4 mb-4">
                <div className="flex flex-col">
                  <label className="text-sm text-gray-600 font-medium">Start Date</label>
                  <input
                    type="date"
                    value={dateFilter.startDate}
                    onChange={(e) =>
                      setDateFilter((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                      }))
                    }
                    className="p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-sm text-gray-600 font-medium">End Date</label>
                  <input
                    type="date"
                    value={dateFilter.endDate}
                    onChange={(e) =>
                      setDateFilter((prev) => ({
                        ...prev,
                        endDate: e.target.value,
                      }))
                    }
                    className="p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  />
                </div>
                <button
                  onClick={() => setDateFilter({ startDate: '', endDate: '' })}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium self-end"
                >
                  Clear Filters
                </button>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl overflow-x-auto"
            >
              <table className="min-w-full">
                <thead>
                  {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id} className="bg-gray-50 text-gray-600 text-sm">
                      {headerGroup.headers.map(header => (
                        <th key={header.id} className="p-4 text-left">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="p-4 text-center text-gray-600">
                        No orders available
                      </td>
                    </tr>
                  ) : (
                    table.getRowModel().rows.map(row => (
                      <motion.tr
                        key={row.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-b border-gray-200"
                      >
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id} className="p-4 text-sm">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg disabled:opacity-50 hover:bg-red-600 transition-colors text-sm font-medium"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg disabled:opacity-50 hover:bg-red-600 transition-colors text-sm font-medium"
                  >
                    Next
                  </button>
                </div>
                <div className="text-sm text-gray-600">
                  Page {pageIndex + 1} of {table.getPageCount()}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Rows per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      table.setPageIndex(0);
                      table.setPageSize(Number(e.target.value));
                    }}
                    className="p-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                  >
                    {[10, 20, 30, 40, 50].map(size => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Users</h2>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-200 rounded-xl overflow-x-auto"
            >
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-sm">
                    <th className="p-4 text-left">Name</th>
                    <th className="p-4 text-left">Email</th>
                    <th className="p-4 text-left">Phone</th>
                    <th className="p-4 text-left">Orders</th>
                    <th className="p-4 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-4 text-center text-gray-600">
                        No users available
                      </td>
                    </tr>
                  ) : (
                    users.map(user => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="p-4 text-sm">{user.username || '-'}</td>
                        <td className="p-4 text-sm">{user.email || '-'}</td>
                        <td className="p-4 text-sm">{user.phone || '-'}</td>
                        <td className="p-4 text-sm">{user.orders || 0}</td>
                        <td className="p-4 flex gap-2">
                          <button
                            onClick={() => setDeleteModal({ show: true, itemId: user.id, type: 'user' })}
                            className={`p-2 rounded-lg text-white transition-colors ${
                              user.id === 1 || user.id === parseInt(userId)
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-red-500 hover:bg-red-600'
                            }`}
                            disabled={user.id === 1 || user.id === parseInt(userId)}
                          >
                            <IonIcon icon={trashOutline} />
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </motion.div>
          </div>
        )}

        {deleteModal.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Deletion</h3>
              <p className="text-sm text-gray-600 mb-6">
                Are you sure you want to delete this {deleteModal.type}? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteModal({ show: false, itemId: null, categoryId: null, type: 'item' })}
                  className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteModal.itemId, deleteModal.type, deleteModal.categoryId)}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}