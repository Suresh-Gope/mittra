const Booking = require("../models/Booking");
const User = require("../models/User");
const { ROLES, BOOKING_STATUS, DEFAULTS } = require("../constants");
const notificationService = require("./notificationService");

const createBooking = async (user, { workerId, service, bookingDate, timeSlot, offeredPrice, location }) => {
  if (user.role !== ROLES.CUSTOMER) {
    const error = new Error("Only customers can create bookings");
    error.statusCode = 403;
    throw error;
  }

  const worker = await User.findById(workerId);
  if (!worker || worker.role !== ROLES.WORKER) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  if (worker._id.toString() === user.id) {
    const error = new Error("You cannot book yourself");
    error.statusCode = 400;
    throw error;
  }

  if (!worker.available) {
    const error = new Error("Worker is currently not available");
    error.statusCode = 400;
    throw error;
  }

  const selectedDate = new Date(bookingDate);
  selectedDate.setHours(23, 59, 59, 999);
  if (selectedDate < new Date()) {
    const error = new Error("Booking date must be a future date");
    error.statusCode = 400;
    throw error;
  }

  const existingBooking = await Booking.findOne({
    customerId: user.id,
    workerId,
    bookingDate,
    status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.ACCEPTED] },
  });

  if (existingBooking) {
    const error = new Error("Booking already exists");
    error.statusCode = 400;
    throw error;
  }

  const workerPrice = worker.price || DEFAULTS.WORKER_PRICE;

  const booking = await Booking.create({
    customerId: user.id,
    workerId,
    service,
    bookingDate,
    timeSlot: timeSlot || "Anytime",
    price: workerPrice,
    offeredPrice: offeredPrice ? Number(offeredPrice) : workerPrice,
    location
  });

  await notificationService.createNotification(
    workerId,
    `New booking request for ${service}`,
    "BOOKING",
    booking._id
  );

  return booking;
};

const getCustomerBookings = async (user) => {
  if (user.role !== ROLES.CUSTOMER) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }
  const bookings = await Booking.find({ customerId: user.id })
    .populate("workerId", "name work image")
    .sort({ createdAt: -1 });
  return bookings;
};

const getWorkerJobs = async (user) => {
  if (user.role !== ROLES.WORKER) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }
  const bookings = await Booking.find({ workerId: user.id })
    .populate("customerId", "name email location")
    .sort({ createdAt: -1 });
  return bookings;
};

const getAllBookings = async () => {
  const bookings = await Booking.find()
    .populate("customerId", "name email")
    .populate("workerId", "name work")
    .sort({ createdAt: -1 });
  return bookings;
};

const getBookingById = async (bookingId, user) => {
  const booking = await Booking.findById(bookingId)
    .populate("customerId", "name email")
    .populate("workerId", "name work email");

  if (!booking) {
    const error = new Error("Booking Not Found");
    error.statusCode = 404;
    throw error;
  }

  const isCustomer = booking.customerId._id.toString() === user.id;
  const isWorker = booking.workerId._id.toString() === user.id;
  const isAdmin = user.role === ROLES.ADMIN;

  if (!isCustomer && !isWorker && !isAdmin) {
    const error = new Error("Not Authorized to view this booking");
    error.statusCode = 403;
    throw error;
  }
  return booking;
};

const updateBooking = async (bookingId, user, body) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const error = new Error("Booking Not Found");
    error.statusCode = 404;
    throw error;
  }

  const isCustomer = booking.customerId.toString() === user.id;
  const isWorker = booking.workerId.toString() === user.id;
  const isAdmin = user.role === ROLES.ADMIN;

  if (!isCustomer && !isWorker && !isAdmin) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }

  if (body.status) {
    const allowedStatuses = Object.values(BOOKING_STATUS);
    if (!allowedStatuses.includes(body.status)) {
      const error = new Error("Invalid status");
      error.statusCode = 400;
      throw error;
    }

    if (booking.status === BOOKING_STATUS.PENDING && body.status === BOOKING_STATUS.COMPLETED) {
      const error = new Error("Must be accepted first");
      error.statusCode = 400;
      throw error;
    }
    if (booking.status === BOOKING_STATUS.COMPLETED && body.status === BOOKING_STATUS.ACCEPTED) {
      const error = new Error("Cannot revert to accepted");
      error.statusCode = 400;
      throw error;
    }

    if (body.status === BOOKING_STATUS.CANCELLED) {
      if (!isCustomer && !isAdmin) {
        const error = new Error("Only customer can cancel");
        error.statusCode = 403;
        throw error;
      }
      if (
        booking.status !== BOOKING_STATUS.PENDING &&
        booking.status !== BOOKING_STATUS.ACCEPTED &&
        !isAdmin
      ) {
        const error = new Error("Cannot cancel this job");
        error.statusCode = 400;
        throw error;
      }

      booking.status = BOOKING_STATUS.CANCELLED;
      booking.cancelledAt = new Date();
      await User.findByIdAndUpdate(booking.workerId, { available: true });
      
      const notifyUserId = isCustomer ? booking.workerId : booking.customerId;
      await notificationService.createNotification(
        notifyUserId,
        `Booking for ${booking.service} was cancelled`,
        "BOOKING",
        booking._id
      );
    } else {
      if (!isWorker && !isAdmin) {
        const error = new Error("Unauthorized");
        error.statusCode = 403;
        throw error;
      }
      booking.status = body.status;

      if (body.status === BOOKING_STATUS.ACCEPTED) {
        booking.acceptedAt = new Date();
        await User.findByIdAndUpdate(booking.workerId, { available: false });
        await notificationService.createNotification(
          booking.customerId,
          `Your booking for ${booking.service} was accepted!`,
          "BOOKING",
          booking._id
        );
      }
      if (body.status === BOOKING_STATUS.COMPLETED) {
        booking.completedAt = new Date();
        await User.findByIdAndUpdate(booking.workerId, { available: true });
        await notificationService.createNotification(
          booking.customerId,
          `Your booking for ${booking.service} has been completed!`,
          "BOOKING",
          booking._id
        );
      }
    }
  }

  if (body.rating) {
    if (!isCustomer) {
      const error = new Error("Only customers can rate");
      error.statusCode = 403;
      throw error;
    }
    if (booking.status !== BOOKING_STATUS.COMPLETED && body.status !== BOOKING_STATUS.COMPLETED) {
      const error = new Error("Rate only after completion");
      error.statusCode = 400;
      throw error;
    }
    if (booking.rating) {
      const error = new Error("Already rated");
      error.statusCode = 400;
      throw error;
    }
    if (body.rating < 1 || body.rating > 5) {
      const error = new Error("Invalid rating");
      error.statusCode = 400;
      throw error;
    }

    booking.rating = body.rating;
    booking.review = body.review;

    if (body.tip !== undefined && Number(body.tip) > 0) {
      booking.tip = Number(body.tip);
    }
  }

  const updatedBooking = await booking.save();

  // Recalculate worker's average rating
  if (body.rating) {
    const stats = await Booking.aggregate([
      { $match: { workerId: booking.workerId, rating: { $exists: true } } },
      { $group: { _id: "$workerId", avgRating: { $avg: "$rating" }, numReviews: { $sum: 1 } } },
    ]);

    if (stats.length > 0) {
      await User.findByIdAndUpdate(booking.workerId, {
        averageRating: parseFloat(stats[0].avgRating.toFixed(1)),
        totalReviews: stats[0].numReviews,
      });
    }
  }

  return updatedBooking;
};

const deleteBooking = async (bookingId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const error = new Error("Booking Not Found");
    error.statusCode = 404;
    throw error;
  }

  await booking.deleteOne();
  return { message: "Booking Deleted" };
};

const processPayment = async (bookingId, user, { amount, paymentMethod }) => {
  const booking = await Booking.findById(bookingId);
  
  if (!booking) {
    const error = new Error("Booking Not Found");
    error.statusCode = 404;
    throw error;
  }
  
  if (booking.customerId.toString() !== user.id) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }
  
  if (booking.paymentStatus === "paid") {
    const error = new Error("Already Paid");
    error.statusCode = 400;
    throw error;
  }
  
  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  booking.paymentStatus = "paid";
  booking.paymentId = `PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  
  await booking.save();
  
  // Notify Worker
  await notificationService.createNotification(
    booking.workerId,
    `Payment of ₹${amount} received for booking ${booking.service}`,
    "BOOKING",
    booking._id
  );
  
  return booking;
};

const getWorkerAnalytics = async (user) => {
  if (user.role !== ROLES.WORKER) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }

  // Get completed bookings for this worker
  const bookings = await Booking.find({ 
    workerId: user.id,
    status: BOOKING_STATUS.COMPLETED
  });

  // Group by month
  const monthlyData = {};
  
  bookings.forEach(booking => {
    const date = new Date(booking.completedAt || booking.updatedAt);
    const month = date.toLocaleString('default', { month: 'short' }); // "Jan", "Feb"
    const year = date.getFullYear();
    const key = `${month} ${year}`;
    
    if (!monthlyData[key]) {
      monthlyData[key] = {
        name: key,
        earnings: 0,
        tips: 0,
        jobs: 0
      };
    }
    
    monthlyData[key].earnings += (booking.price || 0) + (booking.tip || 0);
    monthlyData[key].tips += (booking.tip || 0);
    monthlyData[key].jobs += 1;
  });

  const chartData = Object.values(monthlyData);
  
  const totalEarnings = chartData.reduce((sum, item) => sum + item.earnings, 0);
  const totalJobs = bookings.length;

  return {
    chartData,
    summary: {
      totalEarnings,
      totalJobs
    }
  };
};

const getAdminAnalytics = async (user) => {
  if (user.role !== ROLES.ADMIN) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }

  // Aggregate bookings by status for the Pie chart
  const statusAggregation = await Booking.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 }
      }
    }
  ]);
  const statusData = statusAggregation.map(item => ({
    name: item._id,
    value: item.count
  }));

  // Aggregate completed bookings by month for the Bar chart
  const bookings = await Booking.find({ status: BOOKING_STATUS.COMPLETED });
  const monthlyData = {};
  
  bookings.forEach(booking => {
    const date = new Date(booking.completedAt || booking.updatedAt);
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    const key = `${month} ${year}`;
    
    if (!monthlyData[key]) {
      monthlyData[key] = {
        name: key,
        revenue: 0,
        jobs: 0
      };
    }
    
    monthlyData[key].revenue += (booking.price || 0) + (booking.tip || 0);
    monthlyData[key].jobs += 1;
  });

  const chartData = Object.values(monthlyData);
  const totalRevenue = chartData.reduce((sum, item) => sum + item.revenue, 0);
  const totalJobs = await Booking.countDocuments();

  return {
    chartData,
    statusData,
    summary: {
      totalRevenue,
      totalJobs
    }
  };
};

module.exports = {
  createBooking,
  getCustomerBookings,
  getWorkerJobs,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  getWorkerAnalytics,
  getAdminAnalytics,
  processPayment,
};
