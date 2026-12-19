require("dotenv").config();

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const socketAuth = require("./middleware/socketAuth");
const authRoutes = require("./routes/authRoutes");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(express.json());

app.use(express.static("public"));

// Authentication API
app.use("/api/auth", authRoutes);

// Socket authentication middleware
io.use(socketAuth);

// Socket connection
io.on("connection", (socket) => {
  const { userId, username, role, locationId } =
    socket.user;

  console.log(`${username} connected`);

  // Join location room
  const locationRoom = `location:${locationId}`;

  socket.join(locationRoom);

  // Join role-specific room
  const roleRoom = `location:${locationId}:role:${role}`;

  socket.join(roleRoom);

  console.log(`${username} joined ${locationRoom}`);
  console.log(`${username} joined ${roleRoom}`);

  // Notify everyone in the location
  io.to(locationRoom).emit("user:online", {
    userId,
    username,
    role,
    locationId,
    message: `${username} (${role}) is online`,
  });

  // ==================================
  // EVENT 1: STAFF CREATES ORDER
  // ==================================

  socket.on("order:create", (data, callback) => {
    if (!["admin", "staff"].includes(role)) {
      return callback({
        success: false,
        message: "You cannot create orders",
      });
    }

    if (!data || !data.orderId) {
      return callback({
        success: false,
        message: "Order ID is required",
      });
    }

    const order = {
      orderId: data.orderId,
      items: data.items || [],
      createdBy: username,
      locationId,
      status: "NEW",
    };

    // Notify KDS and admin in this location
    io.to(`location:${locationId}:role:kds`)
      .to(`location:${locationId}:role:admin`)
      .emit("order:created", order);

    callback({
      success: true,
      message: "Order created successfully",
      order,
    });
  });

  // ==================================
  // EVENT 2: KDS UPDATES ORDER STATUS
  // ==================================

  socket.on("order:status:update", (data, callback) => {
    if (!["admin", "kds"].includes(role)) {
      return callback({
        success: false,
        message: "You cannot update order status",
      });
    }

    const allowedStatuses = [
      "IN_KITCHEN",
      "READY",
      "COMPLETED",
    ];

    if (
      !data ||
      !data.orderId ||
      !allowedStatuses.includes(data.status)
    ) {
      return callback({
        success: false,
        message: "Invalid order status",
      });
    }

    const updatedOrder = {
      orderId: data.orderId,
      status: data.status,
      updatedBy: username,
      locationId,
    };

    // Broadcast to everyone in the same location
    io.to(locationRoom).emit(
      "order:status:updated",
      updatedOrder
    );

    callback({
      success: true,
      message: "Order status updated successfully",
    });
  });

  // ==================================
  // EVENT 3: LOCATION MESSAGE
  // ==================================

  socket.on("location:message", (data, callback) => {
    if (!["admin", "kds", "staff", "user"].includes(role)) {
      return callback({
        success: false,
        message: "Permission denied",
      });
    }

    if (
      !data ||
      typeof data.message !== "string" ||
      !data.message.trim()
    ) {
      return callback({
        success: false,
        message: "Message is required",
      });
    }

    const messageData = {
      sender: username,
      role,
      locationId,
      message: data.message.trim(),
    };

    // Send to all connected users in same location
    io.to(locationRoom).emit(
      "location:message:received",
      messageData
    );

    callback({
      success: true,
      message: "Message sent successfully",
    });
  });

  // ==================================
  // EVENT 4: DISCONNECT
  // ==================================

  socket.on("disconnect", (reason) => {
    console.log(`${username} disconnected: ${reason}`);

    io.to(locationRoom).emit("user:offline", {
      userId,
      username,
      role,
      locationId,
    });
  });
});

// Start server
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});