
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

function App() {

  // Socket reference
  const socketRef = useRef(null);

  // React states
  const [connected, setConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  // Reference for automatic scrolling
  const messagesEndRef = useRef(null);


  // Socket.IO connection
  useEffect(() => {

    let cancelled = false;
    let socket;

    async function connectSocket() {

      try {

        // Step 1: Get JWT token from backend
        const response = await fetch(
          "http://localhost:3000/dev-token"
        );

        if (!response.ok) {
          throw new Error("Unable to get JWT token");
        }

        const data = await response.json();

        if (cancelled) return;

        // Step 2: Connect React to Socket.IO
        socket = io("http://localhost:3000", {
          auth: {
            token: data.token
          },
          autoConnect: false
        });

        socketRef.current = socket;

        // Step 3: Connection successful
        socket.on("connect", () => {

          setConnected(true);

          console.log("Connected:", socket.id);

        });

        // Step 4: Connection failed
        socket.on("connect_error", (error) => {

          console.log("Connection error:", error.message);

          setConnected(false);

        });

        // Step 5: Receive messages from backend
        socket.on("receive-message", (data) => {

          setMessages((previousMessages) => [
            ...previousMessages,
            data
          ]);

        });

        // Step 6: Disconnect
        socket.on("disconnect", () => {

          setConnected(false);

          console.log("Disconnected");

        });

        // Start connection after registering listeners
        socket.connect();

      } catch (error) {

        console.error("Socket setup error:", error);

        setConnected(false);

      }

    }

    connectSocket();

    // Cleanup
    return () => {

      cancelled = true;

      if (socket) {

        socket.removeAllListeners();

        socket.disconnect();

      }

      socketRef.current = null;

    };

  }, []);


  // Automatically scroll to latest message
  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });

  }, [messages]);


  // Send message to backend
  function sendMessage() {

    const socket = socketRef.current;

    // Check connection
    if (!socket || !socket.connected) {

      alert("Socket is not connected");

      return;

    }

    // Validate message
    if (!message.trim()) {

      return;

    }

    // Emit message to backend
    socket.emit(
      "send-message",
      {
        message: message.trim()
      },
      (response) => {

        if (response?.success) {

          console.log(response.message);

          setMessage("");

        } else {

          alert(response?.message || "Message sending failed");

        }

      }
    );

  }


  return (

    <div className="container">

      {/* Header */}
      <header className="header">

        <h1>Socket.IO Chat</h1>

        <p>Real-time communication using React</p>

      </header>


      {/* Connection Status */}
      <div className="status">

        <span
          className={`status-dot ${
            connected ? "online" : "offline"
          }`}
        ></span>

        <span>
          {connected ? "Connected" : "Disconnected"}
        </span>

      </div>


      {/* Chat Area */}
      <div className="chat-box">

        {messages.length === 0 ? (

          <p className="empty-state">
            No messages yet. Start a conversation!
          </p>

        ) : (

          messages.map((item, index) => (

            <div
              key={item.id ?? index}
              className="message"
            >

              <strong>{item.username}</strong>

              <p>{item.message}</p>

              <small>{item.time}</small>

            </div>

          ))

        )}

        <div ref={messagesEndRef}></div>

      </div>


      {/* Input Area */}
      <div className="input-area">

        <input
          type="text"
          value={message}
          placeholder="Enter your message..."
          onChange={(event) =>
            setMessage(event.target.value)
          }
          onKeyDown={(event) => {

            if (event.key === "Enter") {

              sendMessage();

            }

          }}
        />

        <button
          type="button"
          onClick={sendMessage}
          disabled={!connected}
        >
          Send
        </button>

      </div>

    </div>

  );

}

export default App;
