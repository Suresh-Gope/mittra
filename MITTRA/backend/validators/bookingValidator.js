const validateCreateBooking = (req, res, next) => {
  const { workerId, service, bookingDate } = req.body;

  if (!workerId) {
    return res.status(400).json({ message: "Worker ID is required" });
  }
  if (!service || !service.trim()) {
    return res.status(400).json({ message: "Service description is required" });
  }
  if (!bookingDate) {
    return res.status(400).json({ message: "Booking date is required" });
  }

  next();
};

module.exports = { validateCreateBooking };
