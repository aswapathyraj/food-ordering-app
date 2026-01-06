# Food Ordering App

A comprehensive full-stack food ordering application designed for restaurants, featuring user authentication, menu management, order processing, and role-based access control.

## Features

- **User Authentication**: Secure signup and login system with role-based access (Customer, Admin, Kitchen Staff)
- **Menu Management**: Dynamic menu with categories, items, pricing, and image uploads
- **Order Processing**: Real-time order placement, status tracking, and payment handling (cash/online)
- **Admin Panel**: Complete administrative control over users, menu, categories, orders, and banners
- **Kitchen Panel**: Dedicated interface for kitchen staff to manage order statuses
- **Banner System**: Promotional banners with discounts and images
- **Responsive Design**: Mobile-friendly interface built with React and Tailwind CSS
- **QR Code Integration**: Generate QR codes for easy access
- **Order History**: Track past orders and transaction details

## Tech Stack

### Frontend
- **React 19.1.0** - Modern JavaScript library for building user interfaces
- **React Router DOM 7.6.2** - Declarative routing for React
- **Axios 1.10.0** - HTTP client for API requests
- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **Framer Motion 12.18.1** - Animation library for React
- **React Slick 0.30.3** - Carousel component
- **QRCode React 4.2.0** - QR code generation
- **React Toastify 11.0.5** - Toast notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express 5.1.0** - Web application framework
- **SQLite 5.1.7** - Lightweight database
- **bcrypt 6.0.0** - Password hashing
- **multer 2.0.1** - File upload handling
- **CORS 2.8.5** - Cross-origin resource sharing
- **CSV Parse/Stringify** - CSV data handling

## Configuration

Before running the application, update the configuration file `client/src/config.js` with your local network settings:

```javascript
// Change this to your PC's local IPv4 address (found using `ipconfig` on Windows or `ifconfig` on Linux/Mac)
export const BASE_URL = "http://YOUR_LOCAL_IP:5000";  // Backend API URL
export const HOST_URL = "http://YOUR_LOCAL_IP:3000";  // Frontend URL
```

**Example:**
```javascript
export const BASE_URL = "http://192.168.1.100:5000";
export const HOST_URL = "http://192.168.1.100:3000";
```

To find your local IP address:
- **Windows**: Open Command Prompt and run `ipconfig`
- **Linux/Mac**: Open Terminal and run `ifconfig` or `ip addr`

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd food-ordering-app
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

## Usage

1. **Configure the application** (see Configuration section above)

2. **Start the backend server**
   ```bash
   cd server
   node index.js
   ```
   The server will run on the configured BASE_URL (e.g., `http://YOUR_LOCAL_IP:5000`)

3. **Start the frontend application**
   ```bash
   cd client
   npm start
   ```
   The application will be available at the configured HOST_URL (e.g., `http://YOUR_LOCAL_IP:3000`)

### Default Credentials

- **Admin User**:
  - Username: `admin`
  - Password: `admin123`

- **Kitchen Staff**:
  - Username: `kitchen`
  - Password: `kitchen123`

## API Endpoints

### Authentication
- `POST /api/signup` - User registration
- `POST /api/login` - User login

### Menu Management
- `GET /api/menu` - Fetch menu items
- `POST /api/menu` - Add new menu item (Admin)
- `PUT /api/menu/:id` - Update menu item (Admin)
- `DELETE /api/menu/:id` - Delete menu item (Admin)

### Categories
- `GET /api/categories` - Fetch categories
- `POST /api/categories` - Add category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Orders
- `POST /api/orders` - Place new order
- `GET /api/orders` - Fetch all orders (Admin/Kitchen)
- `GET /api/orders/history` - Fetch user's order history
- `PUT /api/orders/:id` - Update order status (Admin/Kitchen)
- `PUT /api/orders/:id/cancel` - Cancel order

### Banners
- `GET /api/banners` - Fetch banners
- `POST /api/banners` - Add banner (Admin)
- `PUT /api/banners/:id` - Update banner (Admin)
- `DELETE /api/banners/:id` - Delete banner (Admin)

### Users
- `GET /api/users` - Fetch all users (Admin)
- `GET /api/users/:id` - Fetch user profile
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user (Admin)

## Database Schema

The application uses SQLite with the following main tables:
- `users` - User accounts and authentication
- `categories` - Menu categories
- `menu` - Menu items with pricing and images
- `orders` - Order records with status tracking
- `banners` - Promotional banners

## Project Structure

```
food-ordering-app/
├── client/                 # React frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context providers
│   │   ├── pages/         # Page components
│   │   ├── config.js      # Configuration file
│   │   └── ...
│   └── package.json
├── server/                 # Node.js backend
│   ├── index.js           # Main server file
│   ├── food_ordering.db   # SQLite database
│   └── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.
