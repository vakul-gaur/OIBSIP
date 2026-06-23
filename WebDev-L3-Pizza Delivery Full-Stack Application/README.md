# 🍕 PizzaHub — Full-Stack Pizza Delivery App

A production-grade MERN stack pizza ordering platform with Admin and User roles, real-time order tracking, and Razorpay payment integration.

---

## 🚀 Quick Start (Step-by-Step)

### Prerequisites
- Node.js v18+ installed
- MongoDB installed and running locally (`mongod`)
- Git (optional)

---

### Step 1 — Install Dependencies

```bash
# From the pizza-app/ root folder:
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

---

### Step 2 — Configure Environment Variables

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/pizzaapp
JWT_SECRET=any_long_random_string_here

# Email — use Gmail App Password or Mailtrap (free) for dev
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
ADMIN_EMAIL=admin@pizza.com

# Razorpay — get test keys from razorpay.com dashboard (free signup)
# Leave as-is for DEMO MODE (no real payment needed for testing)
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXX
RAZORPAY_KEY_SECRET=XXXXXXXXXXXXXXXXXXXXXXXX

CLIENT_URL=http://localhost:3000
STOCK_ALERT_THRESHOLD=20
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXXXXXXXX
```

> **Demo Mode**: If Razorpay keys are left as placeholders, the app runs in demo mode — payment is simulated automatically. No real keys needed to test the full flow.

---

### Step 3 — Seed the Database

```bash
npm run seed
# OR: cd backend && node utils/seed.js
```

This creates:
- **Admin**: `admin@pizza.com` / `admin123`
- **Test User**: `user@pizza.com` / `user123` (pre-verified)
- All pizza ingredients in inventory (bases, sauces, cheeses, vegetables)

---

### Step 4 — Start the App

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Server starts on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
# React app opens at http://localhost:3000
```

---

## 🔑 Login Credentials (after seeding)

| Role  | Email              | Password  | Login URL          |
|-------|--------------------|-----------|--------------------|
| Admin | admin@pizza.com    | admin123  | /admin/login       |
| User  | user@pizza.com     | user123   | /login             |

---

## 📱 Feature Walkthrough

### User Flow
1. Register → verify email → login
2. Click **"Build Pizza"** → 4-step builder (Base → Sauce → Cheese → Vegetables)
3. Review order summary → enter delivery address → pay (demo or Razorpay)
4. Track order in real-time on the Order Tracking page
5. View all past orders in **My Orders**

### Admin Flow
1. Go to `/admin/login` → login with admin credentials
2. **Dashboard** — live stats, recent orders, low-stock alerts
3. **Inventory** — view/update stock, add/delete items, get real-time low-stock toasts
4. **Orders** — view all orders, update status (triggers real-time update on user's screen)

---

## ⚙️ Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React.js, React Router, Socket.IO Client, Axios |
| Backend   | Node.js, Express.js, Socket.IO      |
| Database  | MongoDB + Mongoose                  |
| Auth      | JWT + Bcrypt                        |
| Payment   | Razorpay (test mode)                |
| Email     | Nodemailer (Gmail/Mailtrap)         |
| Real-time | Socket.IO (WebSockets)              |
| Cron Jobs | node-cron (inventory alerts)        |

---

## 🗂️ Project Structure

```
pizza-app/
├── backend/
│   ├── config/         # DB connection
│   ├── middleware/      # JWT auth, admin guard
│   ├── models/          # User, Order, Inventory schemas
│   ├── routes/          # auth, admin, pizza, orders, payment, inventory
│   ├── utils/           # email.js, seed.js, cronJobs.js
│   ├── server.js        # Entry point + Socket.IO setup
│   └── .env             # ← Configure this
└── frontend/
    ├── public/
    │   └── index.html   # Razorpay script loaded here
    └── src/
        ├── context/     # AuthContext, SocketContext
        ├── components/  # Navbar
        ├── pages/
        │   ├── auth/    # Login, Register, Forgot/Reset Password, VerifyEmail, AdminLogin
        │   ├── user/    # Dashboard, PizzaBuilder, OrderSummary, OrderTracking, MyOrders
        │   └── admin/   # Dashboard, Inventory, Orders
        └── utils/       # api.js (all Axios calls)
```

---

## 💡 Email Setup (Nodemailer)

### Option A — Gmail App Password (recommended)
1. Enable 2FA on your Gmail account
2. Go to Google Account → Security → App Passwords
3. Generate a 16-character password
4. Use that as `EMAIL_PASS` in `.env`

### Option B — Mailtrap (for dev, no real emails sent)
1. Sign up free at [mailtrap.io](https://mailtrap.io)
2. Get SMTP credentials from your inbox
3. Update `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`

---

## 💳 Razorpay Setup (Test Mode)

1. Sign up free at [razorpay.com](https://razorpay.com)
2. Dashboard → Settings → API Keys → Generate Test Key
3. Copy `Key ID` and `Key Secret` into both `.env` files
4. In test mode, use Razorpay's test card: `4111 1111 1111 1111`

> Without keys, the app automatically runs in **Demo Mode** — payments are simulated.

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint                        | Description          |
|--------|---------------------------------|----------------------|
| POST   | /api/auth/register              | Register user        |
| POST   | /api/auth/login                 | User login           |
| GET    | /api/auth/verify-email/:token   | Verify email         |
| POST   | /api/auth/forgot-password       | Send reset link      |
| POST   | /api/auth/reset-password/:token | Reset password       |

### Admin
| Method | Endpoint          | Description   |
|--------|-------------------|---------------|
| POST   | /api/admin/login  | Admin login   |

### Orders
| Method | Endpoint                  | Description             |
|--------|---------------------------|-------------------------|
| POST   | /api/orders               | Create order            |
| GET    | /api/orders/my            | Get user's orders       |
| GET    | /api/orders/:id           | Get single order        |
| GET    | /api/orders               | Get all orders (admin)  |
| PATCH  | /api/orders/:id/status    | Update status (admin)   |

### Inventory
| Method | Endpoint              | Description             |
|--------|-----------------------|-------------------------|
| GET    | /api/inventory        | Get all items (admin)   |
| POST   | /api/inventory        | Add item (admin)        |
| PATCH  | /api/inventory/:id    | Update stock (admin)    |
| DELETE | /api/inventory/:id    | Delete item (admin)     |

### Payment
| Method | Endpoint                    | Description           |
|--------|-----------------------------|-----------------------|
| POST   | /api/payment/create-order   | Create Razorpay order |
| POST   | /api/payment/verify         | Verify payment        |

---

## 🔄 Real-Time Events (Socket.IO)

| Event                  | Direction        | Description                      |
|------------------------|------------------|----------------------------------|
| `join_order`           | Client → Server  | User joins order room            |
| `join_admin`           | Client → Server  | Admin joins admin room           |
| `order_status_update`  | Server → Client  | Status changed, notifies user    |
| `new_order`            | Server → Admin   | New order placed                 |
| `low_stock_alert`      | Server → Admin   | Stock below threshold            |

---

## ⏰ Cron Jobs

- Runs **every day at 8 AM** + **every 2 hours**
- Checks inventory for items below `alertThreshold`
- Sends email to `ADMIN_EMAIL` with low-stock table
- Emits `low_stock_alert` socket event to admin dashboard

