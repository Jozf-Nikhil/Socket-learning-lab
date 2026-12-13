require("dotenv").config();

const express = require("express");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server);

app.use(express.static("public"));

// DEVELOPMENT ONLY: Generate a sample JWT.
// Replace this with your real login API.
app.get("/dev-token", (req, res) => {
  const role = req.query.role || "KITCHEN";

  if (!["ADMIN", "KITCHEN"].includes(role)) {
    return res.status(400).json({
      success: false,
      message: "Invalid role",
    });
  }

  const token = jwt.sign(
    {
      userId: 101,
      role: role,
      locationId: 1,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  res.json({ token });
});

// Authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Store authenticated user information
    socket.data.user = decoded;

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

// Connection handler
io.on("connection", (socket) => {
  const user = socket.data.user;

  console.log("Authenticated user connected:", user.userId);
  console.log("Role:", user.role);
  console.log("Location:", user.locationId);

  // Authorization: only kitchen users can join
  // their assigned kitchen location.
  socket.on("join-kitchen", (callback) => {
    if (user.role !== "KITCHEN") {
      return callback({
        success: false,
        message: "You are not authorized to access the kitchen",
      });
    }

    const room = `location_${user.locationId}`;

    socket.join(room);

    callback({
      success: true,
      message: `Joined ${room}`,
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", user.userId);
  });
});

// Example function for trusted server-side use.
// Call this after the order status has been saved successfully.
function broadcastOrderStatus(order) {
  const room = `location_${order.locationId}`;

  io.to(room).emit("order-status-updated", {
    orderId: order.orderId,
    status: order.status,
  });
}

server.listen(process.env.PORT || 3000, () => {
  console.log("Server running on http://localhost:3000 ");
});