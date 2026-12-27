# Socket.IO Chat Application

A real-time chat application built using **React, Node.js, Express, and Socket.IO** with JWT-based authentication.

This project demonstrates how to establish authenticated Socket.IO connections between a React frontend and a Node.js backend, exchange real-time messages, and dynamically update the chat interface.

## Features

- Real-time messaging using Socket.IO
- JWT-based Socket.IO authentication
- Dynamic connection status
- Send messages using the Send button
- Send messages using the Enter key
- Receive messages from the backend
- Message timestamps
- Automatic scrolling to the latest message
- Empty-message validation
- Socket connection and disconnection handling
- React state management using Hooks

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- Socket.IO Client
- CSS3

### Backend
- Node.js
- Express.js
- Socket.IO
- JSON Web Token (JWT)

## Project Structure

```text
socket-chat-frontend/
│
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── public/
├── index.html
├── package.json
└── vite.config.js
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
```

### 2. Navigate to the Project

```bash
cd socket-chat-frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Install Socket.IO Client

```bash
npm install socket.io-client
```

### 5. Start the Development Server

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

## Backend Configuration

Make sure your Node.js backend is running on:

```text
http://localhost:3000
```

The frontend communicates with the following backend endpoints and events:

| Type | Name | Purpose |
|---|---|---|
| HTTP GET | `/dev-token` | Generate and retrieve JWT |
| Socket Event | `connect` | Handle successful connection |
| Socket Event | `connect_error` | Handle connection errors |
| Socket Event | `disconnect` | Handle disconnection |
| Socket Event | `send-message` | Send a chat message |
| Socket Event | `receive-message` | Receive a chat message |

### JWT Authentication

The frontend retrieves a JWT token from the backend:

```javascript
const response = await fetch(
  "http://localhost:3000/dev-token"
);

const data = await response.json();
```

The token is passed during Socket.IO connection:

```javascript
const socket = io("http://localhost:3000", {
  auth: {
    token: data.token
  }
});
```

The backend should validate this token using Socket.IO authentication middleware.

## Application Workflow

1. React requests a JWT token from the backend.
2. Backend generates and returns the JWT.
3. React establishes a Socket.IO connection using the token.
4. Backend authenticates the client.
5. Client sends messages using `send-message`.
6. Server broadcasts