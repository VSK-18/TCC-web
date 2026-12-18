# The Curious Creators - Premium STEM & Robotics Platform

A high-performance, aesthetically premium, and fully responsive MERN stack web application built for **The Curious Creators** STEM organization. The website features an interactive engineering blueprint canvas, smooth momentum scrolling, dynamic article writing, contact form storage, parent registrations, and a secure administration control deck.

---

## 🛠️ Technology Stack

### Frontend
- **Core**: React 19, Vite, Tailwind CSS (v3), React Router (v6), React Icons & Lucide Icons.
- **Animations**: Framer Motion (page transitions and scroll reveals), GSAP (fine particle physics/tweens).
- **UX Scroll**: Lenis Smooth Scroll (momentum scrolling controls).

### Backend
- **Core**: Node.js, Express.js.
- **Database**: MongoDB, Mongoose ORM.
- **Security**: JWT Authentication, Bcrypt password hashing.
- **Communications**: Nodemailer (SMTP/Ethereal notification triggers).
- **Files**: Multer (Static file upload systems).

---

## 📁 Directory Structure

```
/the-curious-creators
  ├── package.json               # Workspace script router
  ├── README.md                  # Project manual
  ├── server/
  │   ├── src/
  │   │   ├── config/            # DB (db.js) & Email (email.js) configs
  │   │   ├── controllers/       # Routing handlers
  │   │   ├── middleware/        # JWT (auth.js) & File (upload.js) gates
  │   │   ├── models/            # Mongoose Schema definitions
  │   │   ├── routes/            # REST endpoint routers
  │   │   └── index.js           # Express main server
  │   ├── .env.example
  │   └── package.json
  └── client/
      ├── src/
      │   ├── components/        # HeroCanvas, Navbar, Footer, CustomCursor
      │   ├── context/           # AuthContext (session state)
      │   ├── hooks/             # useLenis (smooth scroll initializer)
      │   ├── pages/             # Home, FTC, About, Gallery, Blogs, Contact, Admin
      │   ├── index.css          # Tailwind, Custom Cursors, Blueprints, Blobs
      │   ├── main.jsx           # React mounting target
      │   └── App.jsx            # Router setup
      ├── tailwind.config.js     # Brand colors and typography
      ├── vite.config.js         # API proxying settings
      └── package.json
```

---

## ⚡ Setup & Startup

### 1. Configure Environments
Create a `.env` file in the `/server` folder matching the variables in `/server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/curious_creators
JWT_SECRET=your_jwt_secret_here
ADMIN_EMAIL=admin@thecuriouscreators.com
ADMIN_PASSWORD=Admin@CC2026!

# SMTP Credentials (optional, defaults to Ethereal mock mailing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=user@gmail.com
SMTP_PASS=app_password
```

### 2. Install Dependencies
Run the installation task from the root workspace directory:
```bash
npm run install-all
```
This automatically runs `npm install` inside both `/client` and `/server` subfolders.

### 3. Launch Development Server
Execute the developer runtime from the root workspace directory:
```bash
npm run dev
```
This boots:
- **Client**: `http://localhost:3000` (Vite dev server)
- **Server**: `http://localhost:5000` (Express API)

---

## 🔒 Default Admin Credentials
Upon the first database connection check, a default administrator account is seeded:
- **Email**: `admin@thecuriouscreators.com`
- **Password**: `Admin@CC2026!`

*Log in at `/login` to access the admin deck, approve camp bookings, post blog articles, or upload photos to the Pinterest masonry grid.*
