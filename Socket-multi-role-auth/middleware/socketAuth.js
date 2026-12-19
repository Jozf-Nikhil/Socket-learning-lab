const jwt = require("jsonwebtoken");

const socketAuth = (socket, next) => {
  try {
    // Get token from socket handshake
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(
        new Error("Authentication token missing")
      );
    }

    // Verify JWT token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Validate required claims
    const validRoles = [
      "admin",
      "kds",
      "staff",
      "user",
    ];

    if (
      !decoded.userId ||
      !decoded.username ||
      !validRoles.includes(decoded.role) ||
      !Number.isInteger(decoded.locationId) ||
      decoded.locationId <= 0
    ) {
      return next(
        new Error("Invalid user permissions")
      );
    }

    // Attach authenticated user to socket
    socket.user = decoded;

    console.log("Authenticated:", socket.user);

    next();
  } catch (error) {
    console.log("Socket authentication failed:", error.message);

    next(new Error("Invalid or expired token"));
  }
};

module.exports = socketAuth;