const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const getConversations = async (userId) => {
  const conversations = await Conversation.find({ participants: userId })
    .populate("participants", "name image role work")
    .populate("lastMessage")
    .sort({ updatedAt: -1 });
  return conversations;
};

const getConversationWithUser = async (currentUserId, targetUserId) => {
  let conversation = await Conversation.findOne({
    participants: { $all: [currentUserId, targetUserId] },
  }).populate("participants", "name image role work");

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [currentUserId, targetUserId],
    });
    conversation = await Conversation.findById(conversation._id).populate("participants", "name image role work");
  }

  const messages = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });
  return { conversation, messages };
};

const sendMessage = async (conversationId, senderId, text, imageUrl = "") => {
  const message = await Message.create({
    conversationId,
    sender: senderId,
    text,
    imageUrl
  });

  const conv = await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
    updatedAt: new Date()
  });

  const receiverId = conv.participants.find(p => p.toString() !== senderId.toString());
  if (receiverId) {
    const senderUser = await require("../models/User").findById(senderId);
    const senderName = senderUser ? senderUser.name : "Someone";

    const notificationService = require("./notificationService");
    await notificationService.createNotification(
      receiverId,
      `You have a new message from ${senderName}`,
      "MESSAGE",
      conversationId
    );
  }

  return message;
};

module.exports = { getConversations, getConversationWithUser, sendMessage };
