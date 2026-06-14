const chatService = require("../services/chatService");

const handleSocketConnection = (io, socket) => {
  console.log("User connected to socket:", socket.id);

  socket.on("register", (userId) => {
    socket.join(userId);
    console.log(`Socket ${socket.id} registered for user ${userId}`);
  });

  socket.on("join_chat", (conversationId) => {
    socket.join(conversationId);
  });

  socket.on("send_message", async (data) => {
    try {
      const message = await chatService.sendMessage(data.conversationId, data.senderId, data.text);
      io.to(data.conversationId).emit("receive_message", message);
    } catch (error) {
      console.error("Socket send_message error:", error);
    }
  });

  // --- WebRTC Signaling ---
  socket.on("call_user", ({ userToCall, signalData, from, name }) => {
    io.to(userToCall).emit("call_user", { signal: signalData, from, name });
  });

  socket.on("answer_call", (data) => {
    io.to(data.to).emit("call_accepted", data.signal);
  });

  socket.on("end_call", ({ to }) => {
    io.to(to).emit("call_ended");
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
};

module.exports = {
  handleSocketConnection
};
