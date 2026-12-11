
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

// Admin namespace
const adminNamespace = io.of("/admin");

adminNamespace.on("connection", (socket) => {
  console.log("Admin connected:", socket.id);

  socket.on("admin-message", (data) => {
    console.log("Admin message:", data);

    adminNamespace.emit("admin-response", {
      message: data.message,
      from: "Admin namespace"
    });
  });

  socket.on("disconnect", () => {
    console.log("Admin disconnected:", socket.id);
  });
});

// Kitchen namespace
const kitchenNamespace = io.of("/kitchen");

kitchenNamespace.on("connection", (socket) => {
  console.log("Kitchen connected:", socket.id);

  socket.on("kitchen-message", (data) => {
    console.log("Kitchen message:", data);

    kitchenNamespace.emit("kitchen-response", {
      message: data.message,
      from: "Kitchen namespace"
    });
  });

  socket.on("disconnect", () => {
    console.log("Kitchen disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log(`Server running on http://localhost:3000 
    - Admin: http://localhost:3000/admin.html
    - Kitchen: http://localhost:3000/kitchen.html`);
});
