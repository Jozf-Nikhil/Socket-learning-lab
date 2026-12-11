
const socket = io();

let currentRoom = null;

function joinRoom() {

  const username =
    document.getElementById("username").value;

  const room =
    document.getElementById("room").value;

  socket.emit("join-room", {
    username,
    room
  }, (response) => {

    console.log(response.message);

    if (response.success) {
      currentRoom = room;
    }

  });

}

function sendMessage() {

  if (!currentRoom) {
    alert("Please join a room first");
    return;
  }

  const username =
    document.getElementById("username").value;

  const message =
    document.getElementById("message").value;

  if (!message.trim()) return;

  socket.emit("send-message", {
    username,
    room: currentRoom,
    message
  });

  document.getElementById("message").value = "";

}

function leaveRoom() {

  if (!currentRoom) return;

  socket.emit("leave-room", currentRoom, (response) => {

    console.log(response.message);

    currentRoom = null;

  });

}

// Receive messages
socket.on("receive-message", (data) => {

  const messages = document.getElementById("messages");

  const div = document.createElement("div");

  div.textContent =
    `${data.username}: ${data.message} (${data.time})`;

  messages.appendChild(div);

});

// Receive user joined notification
socket.on("user-joined", (data) => {

  console.log(data.message);

});
