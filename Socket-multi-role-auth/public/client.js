let socket = null;
let currentUser = null;
let accessToken = null;

// HTML elements
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");

const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const loginMessage = document.getElementById("loginMessage");
const userInfo = document.getElementById("userInfo");
const connectionStatus = document.getElementById("connectionStatus");

const createOrderSection = document.getElementById("createOrderSection");
const updateStatusSection = document.getElementById("updateStatusSection");

const eventList = document.getElementById("eventList");


// ==================================
// 1. LOGIN
// ==================================

loginBtn.addEventListener("click", async () => {

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!username || !password) {
    loginMessage.textContent = "Enter username and password";
    return;
  }

  try {

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });

    const result = await response.json();

    if (!result.success) {
      loginMessage.textContent = result.message;
      return;
    }

    accessToken = result.token;
    currentUser = result.user;

    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    userInfo.innerHTML = `
      <p><strong>Username:</strong> ${currentUser.username}</p>
      <p><strong>Role:</strong> ${currentUser.role}</p>
      <p><strong>Location:</strong> ${currentUser.locationId}</p>
    `;

    // Show role-specific controls
    createOrderSection.classList.toggle(
      "hidden",
      !["admin", "staff"].includes(currentUser.role)
    );

    updateStatusSection.classList.toggle(
      "hidden",
      !["admin", "kds"].includes(currentUser.role)
    );

    connectSocket();

  } catch (error) {
    loginMessage.textContent = "Login failed";
    console.error(error);
  }
});


// ==================================
// 2. SOCKET CONNECTION
// ==================================

function connectSocket() {

  socket = io({
    auth: {
      token: accessToken,
    },
  });

  socket.on("connect", () => {

    connectionStatus.textContent = "Connected";
    connectionStatus.className = "online";

    addEvent("Socket connected successfully");

  });

  socket.on("connect_error", (error) => {

    connectionStatus.textContent =
      `Connection failed: ${error.message}`;

    connectionStatus.className = "offline";

    addEvent(`Socket error: ${error.message}`);

  });

  socket.on("disconnect", (reason) => {

    connectionStatus.textContent = "Disconnected";
    connectionStatus.className = "offline";

    addEvent(`Socket disconnected: ${reason}`);

  });


  // ==================================
  // 3. USER ONLINE
  // ==================================

  socket.on("user:online", (data) => {

    addEvent(
      `${data.username} (${data.role}) joined Location ${data.locationId}`
    );

  });


  // ==================================
  // 4. USER OFFLINE
  // ==================================

  socket.on("user:offline", (data) => {

    addEvent(
      `${data.username} (${data.role}) disconnected`
    );

  });


  // ==================================
  // 5. NEW ORDER RECEIVED
  // ==================================

  socket.on("order:created", (data) => {

    addEvent(
      `New Order: ${data.orderId} | Created by: ${data.createdBy}`
    );

  });


  // ==================================
  // 6. ORDER STATUS UPDATED
  // ==================================

  socket.on("order:status:updated", (data) => {

    addEvent(
      `Order ${data.orderId} status: ${data.status}`
    );

  });


  // ==================================
  // 7. LOCATION MESSAGE
  // ==================================

  socket.on("location:message:received", (data) => {

    addEvent(
      `${data.sender} (${data.role}): ${data.message}`
    );

  });

}


// ==================================
// 8. CREATE ORDER
// ==================================

document.getElementById("createOrderBtn")
  .addEventListener("click", () => {

    if (!socket?.connected) {
      addEvent("Socket is not connected");
      return;
    }

    const orderId = document
      .getElementById("orderId").value.trim();

    const items = document
      .getElementById("orderItems").value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!orderId || items.length === 0) {
      addEvent("Enter order ID and items");
      return;
    }

    socket.emit(
      "order:create",
      {
        orderId,
        items,
      },
      (response) => {

        addEvent(response.message);

      }
    );

  });


// ==================================
// 9. UPDATE ORDER STATUS
// ==================================

document.getElementById("updateStatusBtn")
  .addEventListener("click", () => {

    if (!socket?.connected) {
      addEvent("Socket is not connected");
      return;
    }

    const orderId = document
      .getElementById("statusOrderId").value.trim();

    const status = document
      .getElementById("orderStatus").value;

    if (!orderId) {
      addEvent("Enter order ID");
      return;
    }

    socket.emit(
      "order:status:update",
      {
        orderId,
        status,
      },
      (response) => {

        addEvent(response.message);

      }
    );

  });


// ==================================
// 10. SEND LOCATION MESSAGE
// ==================================

document.getElementById("sendMessageBtn")
  .addEventListener("click", () => {

    if (!socket?.connected) {
      addEvent("Socket is not connected");
      return;
    }

    const message = document
      .getElementById("chatMessage").value.trim();

    if (!message) {
      addEvent("Enter a message");
      return;
    }

    socket.emit(
      "location:message",
      {
        message,
      },
      (response) => {

        addEvent(response.message);

      }
    );

    document.getElementById("chatMessage").value = "";

  });


// ==================================
// 11. DISPLAY EVENTS
// ==================================

function addEvent(message) {

  const event = document.createElement("div");

  event.className = "event";

  // Use textContent to avoid HTML injection
  event.textContent = message;

  eventList.prepend(event);

}


// ==================================
// 12. LOGOUT
// ==================================

logoutBtn.addEventListener("click", () => {

  if (socket) {
    socket.disconnect();
    socket = null;
  }

  accessToken = null;
  currentUser = null;

  dashboardSection.classList.add("hidden");
  loginSection.classList.remove("hidden");

  usernameInput.value = "";
  passwordInput.value = "";

  eventList.innerHTML = "";

  loginMessage.textContent = "";

});