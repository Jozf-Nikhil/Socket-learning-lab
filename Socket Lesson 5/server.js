const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("client-message", (data, callback) => {

    console.log("Received message:", data);

    // Send acknowledgement to client
    callback({
      success: true,
      message: "Message received successfully!"
    });

  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});