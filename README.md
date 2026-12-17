# ☕ StarBugs Kitchen & Cafe — Full-Stack Coffee & Food E-Commerce Platform

A full-stack online storefront for ordering coffee, beverages, and cafe food built with **Node.js (Express 5)**, **PostgreSQL**, **JWT Authentication**, **Multer**, and an interactive **HTML/CSS/JavaScript** frontend.

## ✨ Key Features
- **Authentication & Security:** User registration and login powered by **bcrypt** password hashing and **JWT (JSON Web Token)** route protection (`authRoutes.js`, `middleware.js`).
- **Product Catalog & Media Upload:** Browse menu items, search/filter products, and manage items with image upload support via **Multer** (`productRoutes.js`, `uploadConfig.js`).
- **Shopping Cart & Order Flow:** Add/update/remove cart items and complete checkout backed by relational PostgreSQL tables (`cartRoutes.js`, `kushop_database.sql`).
- **RESTful API + SPA Serving:** Modular Express API routes (`/api/auth`, `/api/products`, `/api/cart`) with centralized error handling (`server.js`).

## 🛠️ Tech Stack
- **Backend:** Node.js · Express 5 · JWT · bcryptjs · Multer · CORS
- **Database:** PostgreSQL (`pg` connection pool + SQL schema `kushop_database.sql`)
- **Frontend:** Vanilla JavaScript (`public/app.js`) · HTML5 / CSS3 (`public/index.html`)

## 📂 Project Structure
```text
├── server.js               # Express entry point & static file server
├── db.js                   # PostgreSQL connection pool
├── authRoutes.js           # Registration & JWT login endpoints
├── productRoutes.js        # Menu & product management APIs
├── cartRoutes.js           # Cart & order checkout APIs
├── middleware.js           # Auth verification middleware
├── uploadConfig.js         # Multer image upload configuration
├── kushop_database.sql     # Relational PostgreSQL database schema
├── public/                 # Frontend UI (index.html, app.js)
└── .env.example            # Environment variable template
```

## 🚀 Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Import `kushop_database.sql` into your local PostgreSQL instance.
3. Copy `.env.example` to `.env` and fill in your local PostgreSQL credentials & `JWT_SECRET`.
4. Start the server:
   ```bash
   npm start
   ```
   The app will run at `http://localhost:5000`.

---
Developed by **Apisara Khantaram** — B.S. Computer Science, Kasetsart University Sriracha Campus
