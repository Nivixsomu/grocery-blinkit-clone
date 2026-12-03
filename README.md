# FreshKart / Kisan Dukaan — Full-Stack Indian Kirana Grocery Platform & Android PWA

A full-stack Online Indian Kirana Grocery Ordering System inspired by Blinkit, featuring a responsive web application and an installable Android Progressive Web App (PWA) powered by a shared Node.js/Express backend and MongoDB Atlas database.

---

## Table of Contents

1. [Project Introduction](#project-introduction)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Folder Structure](#folder-structure)
5. [Frontend Setup](#frontend-setup)
6. [Backend Setup](#backend-setup)
7. [Environment Variables](#environment-variables)
8. [MongoDB Connection & Recovery](#mongodb-connection--recovery)
9. [API Endpoints](#api-endpoints)
10. [Authentication & Email OTP Registration Workflow](#authentication--email-otp-registration-workflow)
11. [Delivery OTP Confirmation Workflow](#delivery-otp-confirmation-workflow)
12. [Deployment Instructions (Free Tier)](#deployment-instructions-free-tier)
13. [Android PWA Installation](#android-pwa-installation)
14. [Troubleshooting](#troubleshooting)

---

## Project Introduction

This platform connects local Indian Kirana vendors, customers, delivery agents, and administrators in a unified ecosystem:

- **Web Storefront**: Full-featured desktop & mobile-responsive grocery shopping website.
- **Android PWA**: Installable standalone mobile app experience with bottom navigation (`Shop`, `Explore`, `Cart`, `Favourite`, `Account`), splash/onboarding screens, and offline shell caching.
- **Multi-Role Dashboards**: Dedicated portals for **Customers**, **Vendors**, **Delivery Agents**, and **Admins**.
- **India-First Design**: INR (`₹`) pricing, `+91` phone numbers, 6-digit Indian PIN code serviceability (starting with Jabalpur, MP and configurable for other Indian cities), and Indian Kirana product categories.

---

## Features

- **Customer Experience**:
  - Splash & onboarding screens with clean green grocery-app UI.
  - Dynamic Indian location & 6-digit pincode serviceability checker (default demonstration city: Jabalpur, MP).
  - 22 Indian Kirana grocery categories with search, sorting, and brand/category filters.
  - Product detail views, persistent Favourites (wishlist), Shopping Cart, and Checkout (Cash on Delivery & Stripe).
  - Order history, order confirmation, and failure recovery screens.
- **Security & Authentication**:
  - JWT-based authentication with role-based access control (`customer`, `vendor`, `admin`, `delivery`).
  - Email OTP verification during registration (hashed OTP, 10-min expiry, 60s resend cooldown, max 5 attempts, rate-limited).
  - Forgot Password & Reset Password via email reset links.
- **Delivery Verification (No Live GPS Tracking)**:
  - Admin assigns a delivery agent to an order.
  - Delivery agent marks order as `picked` → `out_for_delivery` → clicks **"Reached Customer"**.
  - Backend generates a secure, order-bound Delivery OTP and emails it to the customer's registered email.
  - Customer shares the OTP with the agent; agent enters it to mark the order `delivered`.
- **Vendor & Admin Portals**:
  - Vendors can add, edit, delete products and view vendor-specific orders and revenue.
  - Admins can approve vendors and products, manage customers and delivery agents, assign deliveries, and view platform analytics.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React `19.2.0`, Vite `7.2.4`, Tailwind CSS `3.4.19`, React Router DOM `7.10.1`, Axios `1.13.2`, React Icons `5.5.0`, React Hot Toast `2.6.0`, Recharts `3.5.1` |
| **Backend** | Node.js, Express `5.2.1`, Mongoose `9.0.1`, JSON Web Token (`jsonwebtoken` `9.0.3`), `bcryptjs` `3.0.3`, `nodemailer` `10.1.0`, `express-rate-limit` `8.2.1`, `express-validator` `7.3.1`, `helmet` `8.1.0`, `stripe` `20.0.0` |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **PWA** | Web App Manifest (`manifest.webmanifest`), Service Worker (`sw.js`) |
| **Hosting** | Vercel (Frontend) / Render or Railway (Backend) / MongoDB Atlas (Database) |

---

## Folder Structure

```text
grocery-blinkit-clone - Copy/
├── vercel.json                      # Vercel SPA rewrite configuration
├── README.md                        # Project documentation
├── backend/
│   ├── server.js                    # Express app entry point, CORS, Helmet, MongoDB connection
│   ├── package.json                 # Backend dependencies & scripts
│   ├── config/
│   │   └── serviceArea.js           # Configurable Indian serviceable pincodes & cities
│   ├── controllers/
│   │   ├── authController.js        # Register, Email OTP, Login, Forgot/Reset Password
│   │   └── stripeController.js      # Stripe checkout session creation
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification middleware
│   │   ├── roleMiddleware.js        # Role-based access guard
│   │   ├── rateLimiter.js           # Auth & OTP rate limiting
│   │   ├── validate.js              # Express-validator error handler
│   │   └── errorHandler.js          # Global Express error handler
│   ├── models/
│   │   ├── User.js                  # Users (customer, vendor, admin, delivery) + favorites
│   │   ├── Product.js               # Grocery products with category, price, stock, vendor
│   │   ├── Order.js                 # Orders, items, status, delivery OTP fields
│   │   ├── Cart.js                  # Persistent user shopping cart
│   │   ├── Address.js               # Customer delivery addresses
│   │   └── Otp.js                   # Hashed OTP records with TTL expiry
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── productRoutes.js
│   │   ├── publicProductRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── addressRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── vendorRoutes.js
│   │   ├── stripeRoutes.js
│   │   └── locationRoutes.js
│   ├── utils/
│   │   ├── emailProvider.js         # Nodemailer SMTP email sender for OTP & password reset
│   │   └── smsProvider.js           # Legacy SMS provider helper
│   ├── seeds/
│   │   ├── seedProducts.js
│   │   └── seedKiranaProducts.js    # Indian Kirana catalog seeder
│   └── scripts/
│       └── fixProductImages.js      # Script to verify/update product images
└── frontend/
    ├── index.html                   # HTML shell with PWA manifest & theme meta tags
    ├── package.json                 # Frontend dependencies & scripts
    ├── vite.config.js
    ├── tailwind.config.js
    ├── public/
    │   ├── manifest.webmanifest     # Android PWA manifest
    │   ├── sw.js                    # Service worker for app shell & update handling
    │   └── icons/                   # PWA app icons (192x192, 512x512)
    └── src/
        ├── App.jsx                  # Route definitions
        ├── main.jsx                 # React entry + Service Worker registration
        ├── index.css                # Tailwind & custom component styles
        ├── context/
        │   ├── LanguageContext.jsx  # Multi-language support (EN, HI, MR)
        │   └── LocationContext.jsx  # Indian city/pincode delivery location state
        ├── components/              # Reusable UI components (ProductCard, BottomNav, etc.)
        ├── layouts/                 # AdminLayout, VendorLayout
        ├── pages/
        │   ├── Login.jsx, Register.jsx, ForgotPassword.jsx, ResetPassword.jsx
        │   ├── Welcome.jsx          # Splash & onboarding screen
        │   ├── customer/            # Home, Explore, ProductDetails, Favourites, Cart, Checkout, Success, OrderFailed, Account, MyOrders
        │   ├── vendor/              # VendorDashboard, AddProduct, MyProducts, EditProduct, VendorOrders
        │   ├── admin/               # Dashboard, PendingProducts, Vendors, Customers, Orders, DeliveryAgents
        │   └── delivery/            # DeliveryHome, Orders, VerifyOTP
        └── utils/
            ├── api.js               # Axios instance with JWT interceptor
            └── productImages.js     # Category & product fallback images
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

To build for production:

```bash
cd frontend
npm run build
```

---

## Backend Setup

```bash
cd backend
npm install
npm run dev   # Development with nodemon
# or
npm start     # Production with node
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGO_URI` | Yes | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `PORT` | No | Server port (default: `5000`) |
| `JWT_SECRET` | Yes | Secret key for signing JWT tokens |
| `NODE_ENV` | Yes | `development` or `production` |
| `FRONTEND_URL` | Yes | Public frontend URL (e.g., `https://your-app.vercel.app`) for CORS, Stripe redirects, and reset links |
| `SMTP_HOST` | Yes (Prod) | SMTP host (e.g., `smtp.gmail.com` or Brevo/Mailtrap SMTP) |
| `SMTP_PORT` | Yes (Prod) | SMTP port (`587` for TLS or `465` for SSL) |
| `SMTP_USER` | Yes (Prod) | SMTP username / email address |
| `SMTP_PASS` | Yes (Prod) | SMTP password or App Password |
| `EMAIL_FROM` | No | Sender display name and email |
| `STRIPE_SECRET_KEY` | Optional | Stripe secret key for card payments |
| `STRIPE_PUBLIC_KEY` | Optional | Stripe publishable key |
| `RATE_LIMIT_MAX` | No | Max auth requests per 15 min window (default: `20`) |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | Yes | Backend API base URL (e.g., `http://localhost:5000/api` or `https://your-backend.onrender.com/api`) |
| `VITE_PUBLIC_SITE_URL` | No | Public frontend URL for QR code sharing |

---

## MongoDB Connection & Recovery

The application uses **MongoDB Atlas** via Mongoose (`mongoose.connect(process.env.MONGO_URI)` in `backend/server.js`).

- **Cluster Pause / Downtime**: On the MongoDB Atlas Free Tier (`M0`), clusters automatically pause after 60 days of inactivity. If paused, `mongoose.connect` will fail with a timeout or `ECONNREFUSED` / `querySrv` error.
- **Recovery Steps**:
  1. Log in to [MongoDB Atlas](https://cloud.mongodb.com).
  2. Navigate to **Database** → Click **Resume** on the paused cluster (takes 1–3 minutes).
  3. Verify **Network Access** allows your backend host IP (or `0.0.0.0/0` for dynamic cloud hosts like Render).
  4. Verify `MONGO_URI` in `backend/.env` matches the Atlas connection string and database user credentials.
- **Persistence**: All products, users, carts, addresses, and orders are stored persistently in MongoDB Atlas collections (`products`, `users`, `carts`, `addresses`, `orders`, `otps`).

---

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/send-register-otp` — Validate registration details and send 6-digit Email OTP.
- `POST /api/auth/verify-register-otp` — Verify Email OTP and create activated user account.
- `POST /api/auth/register` — Direct registration fallback.
- `POST /api/auth/login` — Authenticate user and return JWT + role.
- `POST /api/auth/forgot-password` — Send password reset email link.
- `POST /api/auth/reset-password` — Verify reset token and update password.
- `GET /api/auth/profile` — Get authenticated user profile.
- `GET /api/auth/favorites` — Get customer's saved favourite products.
- `POST /api/auth/favorites/:productId` — Toggle product in favourites.

### Location (`/api/location`)
- `GET /api/location/serviceable` — List serviceable Indian cities and pincodes.
- `GET /api/location/check-pincode/:pincode` — Check if a 6-digit Indian pincode is serviceable.

### Products (`/api/products` & `/api/products/public`)
- `GET /api/products/public/all` — List all approved products (supports query filters).
- `GET /api/products/public/:id` — Get single approved product details.
- `GET /api/products/public/category/:categoryName` — Filter products by category.
- `GET /api/products/public/search/:keyword` — Search products by keyword.
- `POST /api/products/add` — Vendor: submit new product (pending admin approval).
- `GET /api/products/vendor` — Vendor: list own products.
- `PUT /api/products/:id` — Vendor: update own product.
- `DELETE /api/products/:id` — Vendor: delete own product.

### Cart & Addresses (`/api/cart`, `/api/address`)
- `GET /api/cart` — Get customer cart.
- `POST /api/cart/add` — Add/increment item in cart.
- `POST /api/cart/remove` — Decrement/remove item from cart.
- `GET /api/address` — Get customer saved addresses.
- `POST /api/address/add` — Add a new Indian delivery address.
- `DELETE /api/address/:id` — Delete a saved address.

### Orders & Delivery (`/api/orders`)
- `POST /api/orders/place` — Place order (transactional stock check + pincode validation).
- `GET /api/orders/my-orders` — Customer order history.
- `GET /api/orders/vendor` — Vendor order list.
- `GET /api/orders/all` — Admin: list all orders.
- `PUT /api/orders/assign-delivery/:orderId` — Admin: assign delivery agent.
- `GET /api/orders/delivery/my-orders` — Delivery Agent: list assigned orders.
- `POST /api/orders/delivery/reached-customer/:orderId` — Delivery Agent: trigger secure Delivery OTP email to customer.
- `PUT /api/orders/delivery/update-status/:orderId` — Delivery Agent: update order status (`picked`, `out_for_delivery`, `delivered` with OTP verification).

### Admin & Vendor (`/api/admin`, `/api/vendor`, `/api/stripe`)
- `GET /api/admin/stats` — Platform revenue, orders, users, pending approvals.
- `GET/PUT/DELETE /api/admin/vendors`, `/api/admin/customers`, `/api/admin/delivery-agents`, `/api/admin/products`.
- `GET /api/vendor/stats` — Vendor dashboard metrics.
- `POST /api/stripe/create-session` — Create Stripe checkout session.

---

## Authentication & Email OTP Registration Workflow

1. Customer enters Name, Email, `+91` Mobile Number, Password, and Confirm Password.
2. Backend validates inputs, checks for duplicate email/phone, and enforces a 60-second resend cooldown + IP rate limit.
3. Backend generates a cryptographically random 6-digit OTP, hashes it with SHA-256, and stores it in MongoDB `Otp` collection with a 10-minute TTL.
4. Backend sends the OTP to the customer's email via Nodemailer SMTP.
5. Customer enters the 6-digit OTP; backend verifies the hash, checks expiry and max attempts (5), deletes the used OTP, creates the user, and returns a JWT.

---

## Delivery OTP Confirmation Workflow

*(Note: Live GPS/parcel tracking is intentionally excluded.)*

1. Customer places an order → Admin assigns a Delivery Agent (`confirmed`).
2. Delivery Agent updates status to `picked` → `out_for_delivery`.
3. Upon arriving at the customer's address, the agent clicks **"Reached Customer"**.
4. Backend generates a separate 6-digit Delivery OTP bound to that `orderId`, hashes it, stores it on the `Order` document with a 10-minute expiry and 60s resend cooldown, and emails it to the customer's registered email.
5. Customer shares the OTP with the agent.
6. Agent submits the OTP; backend verifies the hash, expiry, and attempt limit (5), clears the OTP to prevent reuse, records `deliveredAt`, and marks the order `delivered`.

---

## Deployment Instructions (Free Tier)

### 1. Frontend (Vercel — Free Hobby Plan)
- Connect repository to Vercel with Root Directory set to `frontend`.
- Build Command: `npm run build` | Output Directory: `dist`.
- Set `VITE_API_URL` to your deployed backend URL (e.g., `https://your-backend.onrender.com/api`).
- `vercel.json` handles client-side React Router rewrites.

### 2. Backend (Render — Free Web Service Plan)
- Root Directory: `backend`.
- Build Command: `npm install` | Start Command: `npm start`.
- Configure all environment variables (`MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `SMTP_*`, `NODE_ENV=production`).
- **Free Tier Note**: Render free services spin down after 15 minutes of inactivity (first request may take 30–50 seconds to wake up).

---

## Android PWA Installation

1. Open the deployed HTTPS website in **Google Chrome** on Android.
2. Wait for the **"Install App"** banner at the bottom, OR tap Chrome's `⋮` menu → **"Install app"** / **"Add to Home screen"**.
3. The app installs with its green icon and launches in **standalone** full-screen mode without browser chrome.

---

## Troubleshooting

- **MongoDB `querySrv ECONNREFUSED` or timeout**: Check if your MongoDB Atlas M0 cluster is paused or if your IP/cloud host IP is whitelisted in Atlas Network Access.
- **Emails not sending**: Verify `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS` (for Gmail, use a 16-character Google App Password with 2FA enabled).
- **CORS error in browser**: Ensure `FRONTEND_URL` is set in `backend/.env` and matches the exact origin (without trailing slash).
- **PWA not updating**: Close all tabs of the installed PWA and reopen, or clear site storage in Chrome DevTools → Application → Service Workers.

