
require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Temporary token endpoint for learning.
// In production, use your existing login API.
app.get("/dev-token", (req, res) => {
  const token = jwt.sign(
    {
      userId: 101,
      username: "Joseph",
      role: "KITCHEN",
      locationId: 1
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ token });
});

// Socket.IO authentication middleware
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Authentication required"));
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.data.user = decoded;

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

// Socket connection
io.on("connection", (socket) => {
  const user = socket.data.user;

  console.log("User connected:", user.username);
  console.log("Socket ID:", socket.id);

  // Receive message from React
  socket.on("send-message", (data, callback) => {
    const message = data?.message?.trim();

    if (!message) {
      return callback({
        success: false,
        message: "Message cannot be empty"
      });
    }

    const messageData = {
      userId: user.userId,
      username: user.username,
      message: message,
      time: new Date().toLocaleTimeString()
    };

    // Send message to all connected clients
    io.emit("receive-message", messageData);

    callback({
      success: true,
      message: "Message sent successfully"
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", user.username);
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log("Server running on port 3000");
});
