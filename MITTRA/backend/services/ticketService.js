const Ticket = require("../models/Ticket");
const { ROLES } = require("../constants");

const createTicket = async (user, { subject, description }) => {
  const ticket = await Ticket.create({
    userId: user.id,
    subject,
    description
  });
  return ticket;
};

const getMyTickets = async (user) => {
  const tickets = await Ticket.find({ userId: user.id }).sort({ createdAt: -1 });
  return tickets;
};

const getAllTickets = async (user) => {
  if (user.role !== ROLES.ADMIN) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }
  const tickets = await Ticket.find()
    .populate("userId", "name email role")
    .sort({ createdAt: -1 });
  return tickets;
};

const getTicketById = async (ticketId, user) => {
  const ticket = await Ticket.findById(ticketId)
    .populate("userId", "name email")
    .populate("responses.senderId", "name role");

  if (!ticket) {
    const error = new Error("Ticket Not Found");
    error.statusCode = 404;
    throw error;
  }

  const isOwner = ticket.userId._id.toString() === user.id;
  const isAdmin = user.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }

  return ticket;
};

const addReply = async (ticketId, user, { text }) => {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    const error = new Error("Ticket Not Found");
    error.statusCode = 404;
    throw error;
  }

  const isOwner = ticket.userId.toString() === user.id;
  const isAdmin = user.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    const error = new Error("Not Authorized");
    error.statusCode = 403;
    throw error;
  }

  ticket.responses.push({
    senderId: user.id,
    text
  });

  await ticket.save();
  return ticket;
};

const updateTicketStatus = async (ticketId, user, { status }) => {
  if (user.role !== ROLES.ADMIN) {
    const error = new Error("Only admins can update ticket status");
    error.statusCode = 403;
    throw error;
  }

  const ticket = await Ticket.findByIdAndUpdate(
    ticketId,
    { status },
    { new: true }
  );

  if (!ticket) {
    const error = new Error("Ticket Not Found");
    error.statusCode = 404;
    throw error;
  }

  return ticket;
};

module.exports = {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicketById,
  addReply,
  updateTicketStatus
};
