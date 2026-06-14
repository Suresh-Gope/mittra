const chatService = require("../services/chatService");
const asyncHandler = require("../utils/asyncHandler");
const socketModule = require("../socket");

// @desc    Get all active conversations for a user
// @route   GET /api/chat/conversations
const getConversations = asyncHandler(async (req, res) => {
  const conversations = await chatService.getConversations(req.user.id);
  res.json(conversations);
});

// @desc    Get messages with a specific user (creates conversation if none)
// @route   GET /api/chat/:userId
const getMessages = asyncHandler(async (req, res) => {
  const result = await chatService.getConversationWithUser(req.user.id, req.params.userId);
  res.json(result);
});

// @desc    Send a message via HTTP
// @route   POST /api/chat/:conversationId/message
const sendMessage = asyncHandler(async (req, res) => {
  const message = await chatService.sendMessage(req.params.conversationId, req.user.id, req.body.text);
  res.status(201).json(message);
});

// @desc    Send an image message
// @route   POST /api/chat/:conversationId/image
const sendImageMessage = asyncHandler(async (req, res) => {
  if (!req.file) {
    const error = new Error("No image file provided");
    error.statusCode = 400;
    throw error;
  }
  const imageUrl = req.file.filename;
  const message = await chatService.sendMessage(req.params.conversationId, req.user.id, "", imageUrl);
  
  // Emit to socket room for real-time update
  const io = socketModule.getIo();
  if (io) {
    io.to(req.params.conversationId).emit("receive_message", message);
  }

  res.status(201).json(message);
});

module.exports = { getConversations, getMessages, sendMessage, sendImageMessage };
