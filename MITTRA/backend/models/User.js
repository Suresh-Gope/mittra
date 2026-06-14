const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\S+@\S+\.\S+$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
      select: false, // Ensures password is never accidentally returned in queries
    },
    role: {
      type: String,
      enum: ["customer", "worker", "admin"],
      default: "customer",
    },

    // --- Worker Specific Fields ---
    work: {
      type: String,
      default: "", // Kept as 'work' to match your frontend and route population
    },
    experience: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    phone: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "default-avatar.png",
    },
    
    // --- Phase 2 Readiness (Ratings & Availability) ---
    available: {
      type: Boolean,
      default: true, // Used in bookingRoutes to prevent booking busy workers
    },
    availableSlots: {
      type: [String],
      default: ["Morning (9 AM - 1 PM)", "Afternoon (1 PM - 5 PM)", "Evening (5 PM - 9 PM)"]
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    // --- Phase 4 Fix: Separate Suspended state from Busy state ---
    isSuspended: {
      type: Boolean,
      default: false,
    },
    // --- Soft Delete Architecture ---
    isDeleted: {
      type: Boolean,
      default: false,
    },
    pushSubscriptions: {
      type: Array,
      default: []
    },
    portfolio: [{
      imageUrl: String,
      title: String,
      createdAt: {
        type: Date,
        default: Date.now
      }
    }],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    // --- Worker Pricing ---
    price: {
      type: Number,
      default: 500, // Default rate per job in ₹
      min: 0,
    }
  },
  {
    timestamps: true,
  }
);

// --- SECURITY FIX: Hash password before saving ---
// This ensures passwords (including worker passwords added by admin) are ALWAYS hashed.
userSchema.pre("save", async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Helper method to compare passwords during login
userSchema.methods.matchPassword = async function (enteredPassword) {
  // If the password wasn't selected in the query, this will fail gracefully or throw an error
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.index({ email: 1 });

module.exports = mongoose.model("User", userSchema);