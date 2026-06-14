const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: String,
      required: true,
    },
    bookingDate: {
      type: Date,
      required: [true, "Booking date is required"],
    },
    timeSlot: {
      type: String,
      default: "Anytime",
    },
    // --- Job Location ---
    location: {
      address: { type: String },
      lat: { type: Number },
      lng: { type: Number }
    },
    // --- DB Driven Pricing ---
    price: {
      type: Number,
      default: 0, // Worker's listed rate (auto-copied at booking time)
    },
    offeredPrice: {
      type: Number,
      default: 0, // Customer's proposed price for this job
    },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Completed", "Cancelled"],
      default: "Pending",
    },
    // --- Ratings & Reviews ---
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    review: {
      type: String,
    },
    // --- Tip ---
    tip: {
      type: Number,
      default: 0,
      min: 0,
    },
    // --- Analytics Timestamps ---
    acceptedAt: Date,
    completedAt: Date,
    cancelledAt: Date,
    // --- Secure Online Payments ---
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },
    paymentId: {
      type: String,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Booking", bookingSchema);