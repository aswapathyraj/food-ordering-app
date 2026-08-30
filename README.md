# Digi Dine

Digi Dine is a full-stack restaurant ordering application built for a dine-in experience. Customers can browse the menu, add items to a cart, place orders, manage favorites, and view order history. Admin users can manage menu items, categories, banners, and users, while kitchen staff can track and update order statuses.

## Features

- Customer login and signup
- Restaurant menu browsing with filtering and search
- Favorites management
- Cart and checkout flow
- Table-based ordering
- Cash and online payment flows
- Order history and detailed bill view
- Admin dashboard for:
  - categories
  - menu items
  - banners
  - user management
- Kitchen staff order status dashboard
- SQLite-backed persistence

## Tech Stack

### Frontend
- React
- React Router
- Tailwind CSS
- Axios
- Framer Motion
- Ionic icons
- Heroicons

### Backend
- Node.js
- Express
- SQLite3
- bcrypt
- CORS
- Multer

## Project Structure

```text
food-ordering-app/
├── client/
│   ├── public/
│   ├── src/
│   ├── .env
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── .gitignore
├── server/
│   ├── food_ordering.db
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   └── .gitignore
├── README.md
└── .gitignore
```

## Getting Started

### 1. Clone the repository

```bash
git clone <https://github.com/aswapathyraj/food-ordering-app>
cd food-ordering-app
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

```bash
cd ../server
npm install
```

### 4. Configure the app URL

The frontend currently points to a local backend URL in:

- [client/src/config.js](client/src/config.js)

Update the `BASE_URL` and `HOST_URL` values to your machine's local IP or your deployment URL.

Example:

```js
export const BASE_URL = "http://localhost:5000";
export const HOST_URL = "http://localhost:3000";
```

### 5. Start the backend

```bash
cd server
node index.js
```

The server runs on:

```text
http://0.0.0.0:5000
```

### 6. Start the frontend

```bash
cd client
npm start
```

The React app runs in the browser at:

```text
http://localhost:3000
```

## Default Demo Accounts

This app initializes demo users automatically in the database.

### Admin
- Username: `admin`
- Password: `admin123`

### Kitchen Staff
- Username: `kitchen`
- Password: `kitchen123`

> These are demo credentials intended for local development/testing.

## Environment Variables

The project currently uses minimal environment configuration.

### Frontend
- [client/.env](client/.env)

Current value:

```env
HOST=0.0.0.0
```

### Backend
There are no dedicated backend `.env` variables in this version. The server uses hardcoded configuration and SQLite directly.

## API Overview

The backend exposes a REST API on the Express server.

### Auth
- `POST /api/signup`
- `POST /api/login`

### Categories
- `GET /api/categories`
- `POST /api/categories`
- `PUT /api/categories/:id`
- `DELETE /api/categories/:id`

### Menu
- `GET /api/menu`
- `POST /api/menu`
- `PUT /api/menu/:id`
- `DELETE /api/menu/:id`

### Orders
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/history`
- `GET /api/orders/:id`
- `PUT /api/orders/:id/cancel`
- `PUT /api/orders/:orderId`

### Banners
- `GET /api/banners`
- `POST /api/banners`
- `PUT /api/banners/:id`
- `DELETE /api/banners/:id`

### Users
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

## Data Model

The app uses SQLite with the following main tables:

- `users`
- `categories`
- `menu`
- `orders`
- `banners`

The `orders.items` column stores item data as JSON text.

## Notes

- The app is designed as a local demo project and is not yet production-hardened.
- Authentication is header-based (`x-user-id`) rather than JWT.
- The app uses a local SQLite database file, `server/food_ordering.db`.
- The application configuration is mostly hardcoded for local development.

## License

This project is currently unlicensed unless you add a license file for your own use case.

## Contributing

Feel free to fork the project and improve it. Common areas to expand:

- JWT-based auth
- PostgreSQL migration
- better validation and error handling
- API router/service separation
- unit and integration tests
- deployment configuration

## Screenshot / Demo Notes

The UI is designed around a mobile-first ordering experience and includes:

- intro flow
- menu browsing
- cart / checkout
- profile and order history
- admin management panel
- kitchen staff panel

---

Built for restaurant ordering and table-based service workflows.
