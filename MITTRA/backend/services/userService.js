const User = require("../models/User");
const Booking = require("../models/Booking");
const { ROLES, DEFAULTS } = require("../constants");

const getProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user || user.isDeleted) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (typeof user.image !== "string" || user.image.trim() === "") {
    user.image = DEFAULTS.AVATAR;
    await user.save();
  }

  return user;
};

const updateProfile = async (userId, body, file) => {
  const user = await User.findById(userId);

  if (!user || user.isDeleted) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (body.email && body.email !== user.email) {
    const emailExists = await User.findOne({ email: body.email });
    if (emailExists) {
      const error = new Error("Email already in use");
      error.statusCode = 409;
      throw error;
    }
    user.email = body.email;
  }

  user.name = body.name || user.name;
  user.location = body.location || user.location;
  user.phone = body.phone || user.phone;

  if (body.coordinates) {
    try {
      user.coordinates = typeof body.coordinates === 'string' ? JSON.parse(body.coordinates) : body.coordinates;
    } catch (e) {
      console.error("Invalid coordinates format");
    }
  }

  if (user.role === ROLES.WORKER) {
    user.work = body.work || user.work;
    user.experience = body.experience || user.experience;
    if (body.price !== undefined && body.price !== "") {
      user.price = Number(body.price);
    }
  }

  if (file) {
    user.image = file.filename;
  }

  const updatedUser = await user.save();

  return {
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    location: updatedUser.location,
    coordinates: updatedUser.coordinates,
    phone: updatedUser.phone,
    role: updatedUser.role,
    image: updatedUser.image,
    available: updatedUser.role === ROLES.WORKER ? updatedUser.available : undefined,
    isSuspended: updatedUser.role === ROLES.WORKER ? updatedUser.isSuspended : undefined,
    averageRating: updatedUser.role === ROLES.WORKER ? updatedUser.averageRating : undefined,
    totalReviews: updatedUser.role === ROLES.WORKER ? updatedUser.totalReviews : undefined,
    price: updatedUser.role === ROLES.WORKER ? updatedUser.price : undefined,
  };
};

const changePassword = async (userId, { oldPassword, newPassword }) => {
  if (!newPassword || newPassword.length < DEFAULTS.PASSWORD_MIN_LENGTH) {
    const error = new Error(`New password must be at least ${DEFAULTS.PASSWORD_MIN_LENGTH} characters long`);
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId).select("+password");

  if (!user || user.isDeleted) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (!(await user.matchPassword(oldPassword))) {
    const error = new Error("Incorrect old password");
    error.statusCode = 400;
    throw error;
  }

  if (await user.matchPassword(newPassword)) {
    const error = new Error("New password must be different from old password");
    error.statusCode = 400;
    throw error;
  }

  user.password = newPassword;
  await user.save();

  return { message: "Password updated successfully" };
};

const getWorkers = async (query) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || DEFAULTS.PAGINATION_LIMIT;
  const skip = (page - 1) * limit;

  const filter = {
    role: ROLES.WORKER,
    isSuspended: false,
    isDeleted: { $ne: true },
  };

  // Advanced Filters
  if (query.search) {
    const searchRegex = new RegExp(query.search, 'i');
    filter.$or = [
      { name: searchRegex },
      { work: searchRegex },
      { location: searchRegex }
    ];
  }
  
  if (query.category && query.category !== "All") {
    filter.work = query.category;
  }
  
  if (query.availableOnly === 'true') {
    filter.available = true;
  }
  
  if (query.minRating) {
    filter.averageRating = { $gte: Number(query.minRating) };
  }
  
  if (query.maxPrice) {
    filter.price = { $lte: Number(query.maxPrice) };
  }

  const [workers, total] = await Promise.all([
    User.find(filter)
      .select("name work experience location coordinates image available isSuspended averageRating totalReviews price isVerified")
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    data: workers,
    page,
    totalPages: Math.ceil(total / limit),
    total,
  };
};

const getAdminWorkers = async () => {
  const workers = await User.find({ role: ROLES.WORKER }).select(
    "name work experience location coordinates image available isSuspended isDeleted averageRating totalReviews price isVerified"
  );
  return workers;
};

const getWorkerById = async (workerId) => {
  const worker = await User.findOne({
    _id: workerId,
    role: ROLES.WORKER,
    isSuspended: false,
    isDeleted: { $ne: true },
  }).select("-password");

  if (!worker) {
    const error = new Error("Worker not found or unavailable");
    error.statusCode = 404;
    throw error;
  }
  return worker;
};

const getWorkerReviews = async (workerId) => {
  const reviews = await Booking.find({
    workerId: workerId,
    rating: { $ne: null },
  })
    .populate("customerId", "name")
    .select("rating review customerId");

  return reviews;
};

const toggleAvailability = async (userId, userRole) => {
  if (userRole !== ROLES.WORKER) {
    const error = new Error("Only workers can update their availability");
    error.statusCode = 403;
    throw error;
  }

  const worker = await User.findById(userId);

  if (!worker || worker.isDeleted) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  if (worker.isSuspended) {
    const error = new Error("Cannot toggle availability while suspended.");
    error.statusCode = 403;
    throw error;
  }

  worker.available = !worker.available;
  await worker.save();

  return {
    message: `Status updated to ${worker.available ? "Available" : "Busy"}`,
    available: worker.available,
  };
};

const addWorker = async (body, file) => {
  if (!body.name || !body.email || !body.password) {
    const error = new Error("Name, email and password are required");
    error.statusCode = 400;
    throw error;
  }

  const existingWorker = await User.findOne({ email: body.email });
  if (existingWorker) {
    const error = new Error("Worker already exists");
    error.statusCode = 409;
    throw error;
  }

  const worker = await User.create({
    name: body.name,
    email: body.email,
    password: body.password,
    role: ROLES.WORKER,
    work: body.work,
    experience: body.experience,
    location: body.location,
    phone: body.phone,
    price: body.price ? Number(body.price) : DEFAULTS.WORKER_PRICE,
    image: file ? file.filename : DEFAULTS.AVATAR,
  });

  return {
    _id: worker._id,
    name: worker.name,
    email: worker.email,
    role: worker.role,
    work: worker.work,
  };
};

const deleteWorker = async (workerId) => {
  const worker = await User.findById(workerId);
  if (!worker || worker.role !== ROLES.WORKER) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  worker.isDeleted = true;
  worker.available = false;
  worker.isSuspended = false;
  await worker.save();

  return { message: "Worker successfully removed from the system" };
};

const suspendWorker = async (workerId) => {
  const worker = await User.findById(workerId);
  if (!worker || worker.role !== ROLES.WORKER || worker.isDeleted) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  worker.isSuspended = !worker.isSuspended;

  if (worker.isSuspended) {
    worker.available = false;
  }

  await worker.save();

  return {
    message: `Worker successfully ${worker.isSuspended ? "Suspended" : "Unsuspended"}`,
    isSuspended: worker.isSuspended,
  };
};

const restoreWorker = async (workerId) => {
  const worker = await User.findById(workerId);
  if (!worker || worker.role !== ROLES.WORKER) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  worker.isDeleted = false;
  worker.isSuspended = false;
  worker.available = true;
  await worker.save();

  return {
    message: "Worker successfully restored to the system and is now available",
    isDeleted: worker.isDeleted,
    available: worker.available,
  };
};

const verifyWorker = async (workerId) => {
  const worker = await User.findById(workerId);
  if (!worker || worker.role !== ROLES.WORKER || worker.isDeleted) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  worker.isVerified = !worker.isVerified;
  await worker.save();

  return {
    message: `Worker successfully ${worker.isVerified ? "Verified" : "Unverified"}`,
    isVerified: worker.isVerified,
  };
};

const addPortfolioItem = async (userId, body, file) => {
  if (!file) {
    const error = new Error("Image file is required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(userId);
  if (!user || user.role !== ROLES.WORKER) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  const newItem = {
    imageUrl: file.filename,
    title: body.title || ""
  };

  user.portfolio.push(newItem);
  await user.save();

  return user.portfolio;
};

const deletePortfolioItem = async (userId, itemId) => {
  const user = await User.findById(userId);
  if (!user || user.role !== ROLES.WORKER) {
    const error = new Error("Worker not found");
    error.statusCode = 404;
    throw error;
  }

  user.portfolio = user.portfolio.filter(item => item._id.toString() !== itemId.toString());
  await user.save();

  return user.portfolio;
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getWorkers,
  getAdminWorkers,
  getWorkerById,
  getWorkerReviews,
  toggleAvailability,
  addWorker,
  deleteWorker,
  suspendWorker,
  restoreWorker,
  verifyWorker,
  addPortfolioItem,
  deletePortfolioItem,
};
