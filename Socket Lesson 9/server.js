const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

const allowedRooms = ["kochi", "thrissur"];

io.on("connection", (socket) => {

  console.log("Client connected:", socket.id);

  // Join restaurant room
  socket.on("join-room", (room, callback) => {

    if (!allowedRooms.includes(room)) {
      return callback({
        success: false,
        message: "Invalid restaurant location"
      });
    }

    socket.join(room);

    console.log(`${socket.id} joined ${room}`);

    callback({
      success: true,
      message: `Successfully joined ${room}`
    });

  });

  // Leave restaurant room
  socket.on("leave-room", (room, callback) => {

    socket.leave(room);

    console.log(`${socket.id} left ${room}`);

    callback({
      success: true,
      message: `Successfully left ${room}`
    });

  });

  // Send message to everyone in a room
  socket.on("send-room-message", (data) => {

    console.log("Message received:", data);

    socket.to(data.room).emit("receive-room-message", {
      sender: socket.id,
      message: data.message,
      room: data.room
    });

  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });

});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});