const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

io.on("connection", (socket) => {

  console.log("Client connected:", socket.id);

  socket.on("client-message", (data) => {

    console.log("Message received:", data);

    // Send only to the current client
    socket.emit("server-message", {
      sender: "Server",
      message: data.message
    });

  });

});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});