# StarBugs Kitchen & Cafe

Full-stack web app for ordering coffee and cafe food, built with Node.js, Express, and PostgreSQL.

## Features
- User registration and login (`bcryptjs` + JWT)
- Menu browsing, search, and product image upload (`multer`)
- Shopping cart and order checkout backed by PostgreSQL

## Tech Stack
- Node.js, Express 5, PostgreSQL (`pg`), JWT, bcryptjs, Multer
- HTML, CSS, JavaScript (`public/`)

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Import `kushop_database.sql` into PostgreSQL.
3. Copy `.env.example` to `.env` and set your database credentials and `JWT_SECRET`.
4. Start the server:
   ```bash
   npm start
   ```
   Runs at `http://localhost:5000`.
