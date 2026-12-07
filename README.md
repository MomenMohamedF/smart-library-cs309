# Smart Library & E-Library (`smart-library-cs309`)

CS 309 Full-Stack Web Development — **Project 08: Smart Library & E-Library**

## Week 1 Project Analysis

### 1. Problem Statement
Manual university library borrowing logs make it difficult for students to check whether physical copies are currently available, lead to slow reservation handling, and leave digital academic resources fragmented outside a unified catalog. Librarians spend excessive time tracking check-outs, returns, and overdue items manually.

### 2. Target Users
- **Students**: Search titles, check real-time copy availability, reserve physical copies, review books, and read approved digital materials online.
- **Librarians**: Maintain the book catalog, verify copy stock, approve or process loans and returns, and publish approved digital e-books.

### 3. Goals
- Replace paper/manual borrowing logs with a searchable, centralized catalog.
- Provide instant visibility into physical copy availability (`available` vs. `reserved/loaned`).
- Enable seamless self-service reservations and role-based loan/return management.
- Unify physical copy borrowing and approved online e-library resources under one account system.

### 4. How to Solve the Problem
Build a MERN full-stack web application (**React + Express + MongoDB + Mongoose**) with:
- Role-based accounts (`student` and `librarian`) using JWT authentication (`Register`, `Login`, `Profile`).
- Searchable catalog, single-item detail view, cover image uploads, borrower reviews, and a reservation basket ("Add to Cart").
- Librarian workflow to record check-outs and returns that automatically update available copy counts.

### 5. Usage Patterns
- **Student flow**: Register/Login -> Update profile & subject interests -> Search books -> Add copies to reservation basket -> Submit reservation -> Pick up physical book or open approved e-book -> Leave review.
- **Librarian flow**: Login -> Add/update book records & cover images -> Review student reservations -> Check out copy (stock decreases) -> Record return (stock updates).

---

## Project Structure

- `client/` — React + Vite frontend (`RegisterPage`, `LoginPage`, `ProfilePage`, `AuthContext`, `react-router-dom`)
- `server/` — Node.js + Express + Mongoose backend (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/profile`, `/api/auth/password`, `/api/health`)

## Setup & Running Locally

### 1. Install dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` in both `server/` and `client/`:

- `server/.env`:
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/smart-library
  JWT_SECRET=your_secret_key
  CLIENT_URL=http://localhost:5173
  ```
  *(Note: If `MONGO_URI` is left empty in development, the server automatically uses a local JSON fallback store at `server/.dev-users.json` so you can test Register/Login/Profile immediately.)*

- `client/.env`:
  ```env
  REACT_APP_API_URL=http://localhost:5000
  VITE_API_URL=http://localhost:5000
  ```

### 3. Run backend & frontend
In two terminals:
```bash
npm run server
```
```bash
npm run client
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
