
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const allowedRooms = [
  "developers",
  "testers",
  "designers",
  "managers"
];

io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  // Join chat room
  socket.on("join-room", (data, callback) => {

    const { username, room } = data;

    if (!allowedRooms.includes(room)) {
      return callback({
        success: false,
        message: "Invalid room"
      });
    }

    socket.join(room);

    console.log(`${username} joined ${room}`);

    // Notify other members
    socket.to(room).emit("user-joined", {
      username: username,
      message: `${username} joined the room`
    });

    callback({
      success: true,
      message: `Welcome to ${room}`
    });

  });

  // Send room message
  socket.on("send-message", (data) => {

    const { username, room, message } = data;

    io.to(room).emit("receive-message", {
      username,
      message,
      time: new Date().toLocaleTimeString()
    });

  });

  // Leave room
  socket.on("leave-room", (room, callback) => {

    socket.leave(room);

    console.log(`${socket.id} left ${room}`);

    callback({
      success: true,
      message: `You left ${room}`
    });

  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });

});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
