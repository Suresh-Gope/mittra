# MITTRA — Service Booking Platform

MITTRA is a modern, responsive, industry-standard MERN stack application that connects customers with local service workers (plumbers, electricians, painters, etc.).

## 🚀 Features

- **Authentication**: JWT-based login, registration, and secure password reset via email.
- **Role-Based Access Control (RBAC)**: Distinct dashboards and permissions for `customer`, `worker`, and `admin`.
- **Dynamic Pricing & Tipping**: Workers set their rates; customers can propose custom rates and leave tips.
- **Marketplace & Geolocation**: Discover local workers on interactive maps powered by `leaflet` and `react-leaflet`.
- **Real-Time Chat & Video Calls**: Instant messaging and peer-to-peer video communication using `socket.io` and `simple-peer`.
- **Push Notifications**: Live updates for bookings, messages, and platform alerts via `web-push` and WebSockets.
- **Reviews & Ratings**: Customers can rate completed jobs, automatically updating the worker's average rating.
- **Support Ticketing System**: In-built customer support ticketing for dispute resolution and queries.
- **Analytics & Reporting**: Interactive admin dashboards featuring data visualization using `recharts`.
- **Admin Management**: Admins can manage users, soft-delete/suspend accounts, resolve tickets, and view platform metrics.
- **Modern UI**: Fully responsive design with glassmorphism, dynamic accents, and `lucide-react` SVG icons.

## 🛠️ Tech Stack

**Frontend:**
- React 18 & React Router DOM v7
- Socket.IO-client & Simple-Peer (Real-time & WebRTC)
- React-Leaflet (Interactive Maps)
- Recharts (Data Visualization)
- Axios (with interceptors)
- Lucide React (Icons)
- Vanilla CSS & Bootstrap

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- Socket.IO (WebSockets)
- Web-Push (Push Notifications)
- JSON Web Tokens (JWT) & bcryptjs
- Nodemailer (Password Resets)
- Multer (Image Uploads)

## 📁 Project Structure

Following industry standards, the project separates concerns logically:

```
MITTRA/
├── backend/
│   ├── config/          # DB, email, multer configurations
│   ├── constants/       # Magic strings, enums, defaults
│   ├── controllers/     # Business logic (auth, user, booking, chat, tickets)
│   ├── middleware/      # Auth, admin, centralized error handling
│   ├── models/          # Mongoose schemas (User, Booking, Message, Ticket, etc.)
│   ├── routes/          # Express thin routes
│   ├── utils/           # Helper functions
│   ├── validators/      # Input validation middleware
│   └── server.js        # Entry point
└── frontend/
    └── src/
        ├── components/  # Reusable UI components
        ├── constants/   # Shared frontend constants
        ├── hooks/       # Custom React hooks
        ├── pages/       # auth, customer, worker, admin, chat, marketplace
        ├── styles/      # variables, base, components, pages
        ├── utils/       # axiosInstance, auth utilities
        └── App.js
```

## ⚙️ Setup & Installation

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Local or Atlas)

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FRONTEND_URL=http://localhost:3000
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
```
Start the backend:
```bash
npm start
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file in the `frontend/` directory (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SERVER_URL=http://localhost:5000
```
Start the frontend:
```bash
npm start
```

## 🔐 Default Credentials

To explore the system, you can register new users or use existing ones (if seeded):
- **Admin**: requires `role: "admin"` directly in the database.
- **Worker**: can be added via the Admin Dashboard or Marketplace.
- **Customer**: can register freely via the frontend.
