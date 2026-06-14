const ticketService = require("../services/ticketService");
const asyncHandler = require("../utils/asyncHandler");

const createTicket = asyncHandler(async (req, res) => {
  const result = await ticketService.createTicket(req.user, req.body);
  res.status(201).json(result);
});

const getMyTickets = asyncHandler(async (req, res) => {
  const result = await ticketService.getMyTickets(req.user);
  res.json(result);
});

const getAllTickets = asyncHandler(async (req, res) => {
  const result = await ticketService.getAllTickets(req.user);
  res.json(result);
});

const getTicketById = asyncHandler(async (req, res) => {
  const result = await ticketService.getTicketById(req.params.id, req.user);
  res.json(result);
});

const addReply = asyncHandler(async (req, res) => {
  const result = await ticketService.addReply(req.params.id, req.user, req.body);
  res.json(result);
});

const updateTicketStatus = asyncHandler(async (req, res) => {
  const result = await ticketService.updateTicketStatus(req.params.id, req.user, req.body);
  res.json(result);
});

module.exports = {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicketById,
  addReply,
  updateTicketStatus
};
