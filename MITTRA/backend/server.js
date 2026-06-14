const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const morgan = require("morgan");

const socketModule = require("./socket");
const { handleSocketConnection } = require("./controllers/socketController");

// Load environment variables
dotenv.config();

// Pre-flight Config Check
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("FATAL ERROR: MONGO_URI or JWT_SECRET is not defined in .env");
  process.exit(1);
}

// Database connection
const connectDB = require("./config/db");
connectDB();

// Initialize Express
const app = express();
const server = http.createServer(app);

// Initialize Socket.io via helper module
const io = socketModule.init(server);

// --- Core Middleware ---
// Security Headers
app.use(helmet());
// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
// Request Logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Payload handling and Sanitization
app.use(express.json());
app.use(mongoSanitize());

app.use("/uploads", express.static("uploads"));

// --- API Routes ---
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/tickets", require("./routes/ticketRoutes"));

// --- Socket.IO Handling ---
io.on("connection", (socket) => {
  handleSocketConnection(io, socket);
});

// --- Health Check ---
app.get("/", (req, res) => {
  res.send("MITTRA API Running with Socket.IO");
});

// --- Error Handling (must be AFTER routes) ---
const { notFound, errorHandler } = require("./middleware/errorHandler");
app.use(notFound);
app.use(errorHandler);

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});