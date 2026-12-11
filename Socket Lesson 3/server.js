const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Listen for client message
  socket.on("client-message", (data) => {
    console.log("Message received:", data);

    socket.emit("server-message", data);
  });

  socket.on("disconnect", (reason) => {
    console.log("Client disconnected: ", socket.id, reason);
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
