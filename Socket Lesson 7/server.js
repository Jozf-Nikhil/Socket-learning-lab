const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server);

// Serve frontend
app.use(express.static("public"));

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Listen for user-login event
  socket.on("user-login", (data, callback) => {
    console.log("Login request received:", data);

    // Here if the callback is not give it cause an error  
    // so that will be shown in the web console with the delay of 5 sec
    // // Task 2: Validate username
    // if (!data.username) {
    //   return callback({
    //     success: false,
    //     message: "Username is required",
    //   });
    // }

    // // Task 1: Successful acknowledgement
    // callback({
    //   success: true,
    //   message: "Login request received",
    // });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});