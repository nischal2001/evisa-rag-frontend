import { useState } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const query = input;
    const userMsg = { sender: "user", text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/ask?query=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error("Backend error. Check server.");
      }

      const data = await response.json();
      console.log("Backend Response:", data);

      const botReply =
        data.answer ||
        "⚠️ No answer returned by backend. Check backend RAG pipeline.";

      const botMsg = { sender: "bot", text: botReply };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error("Frontend Error:", err);

      const errorMsg = {
        sender: "bot",
        text: "⚠️ Unable to reach backend. Please check server console.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    }

    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="chat-container">
      <header className="header">E-Visa RAG Assistant</header>

      <div className="messages-window">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={
              msg.sender === "user"
                ? "bubble user-bubble"
                : "bubble bot-bubble"
            }
          >
            {msg.text}
          </div>
        ))}

        {loading && (
          <div className="bubble bot-bubble typing">Thinking...</div>
        )}
      </div>

      <div className="input-bar">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Ask something..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default App;
