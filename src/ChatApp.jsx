import React, { useState, useRef, useEffect } from "react";
import logo from "./assets/6523800.jpg";

function ChatApp() {
  const [messages, setMessages] = useState([]); // [{ role: 'user'|'assistant', text: string }]
  const [input, setInput] = useState("");
  const chatContainerRef = useRef(null);
  const threadIdRef = useRef(
    Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
  );

  useEffect(() => {
    scrollToBottom();
  }, [messages]); // assuming messages is your chat array
  

  const scrollToBottom = () => {
    const container = chatContainerRef.current;
    if (container) {
      requestAnimationFrame(() => {
        container.scrollTo({
          top: container.scrollHeight + 50,
          behavior: "smooth",
        });
      });
    }
  };
  

  const callServer = async (inputText) => {
    const response = await fetch("http://localhost:3001/chat", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        threadId: threadIdRef.current,
        message: inputText,
      }),
    });
    if (!response.ok) {
      throw new Error("Error in response.");
    }
    const result = await response.json();
    return result.message;
  };

  const generate = async (text) => {
    const userMsg = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    scrollToBottom();

    const thinkingMsg = { role: "assistant", text: "Thinking..." };
    setMessages((prev) => [...prev, thinkingMsg]);

    try {
      const assistantMsg = await callServer(text);
      setMessages((prev) => [
        ...prev.slice(0, -1), // remove 'Thinking...'
        { role: "assistant", text: assistantMsg },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { role: "assistant", text: "Error fetching response." },
      ]);
    }

    scrollToBottom();
  };

  const handleAsk = async () => {
    const text = input.trim();
    if (!text) return;
    await generate(text);
  };

  const handleEnter = async (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const text = input.trim();
      if (!text) return;
      await generate(text);
    }
  };

  return (
    <div className="bg-neutral-900 text-white min-h-screen overflow-x-hidden">
      {/* Logo */}
      <div className="flex items-center px-8 pt-4">
        <img
          src={logo}
          alt="logo"
          width="80"
          height="80"
          className="animate-pulse shadow-[0_0_20px_rgba(255,255,255,0.6)] rounded-full"
        />
      </div>

      {/* Chat area */}
      <div
        id="chat-container"
        ref={chatContainerRef}
        className="container mx-auto max-w-3xl pb-[30px] px-2 overflow-y-auto scroll-smooth h-[calc(100vh-240px)]"
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`my-6 p-3 rounded-xl max-w-fit ${
              msg.role === "user"
                ? "bg-neutral-800 ml-auto"
                : "bg-transparent text-left"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Input area */}
      <div className="fixed inset-x-0 bottom-0 flex items-center justify-center bg-neutral-900">
        <div className="bg-neutral-800 p-2 rounded-3xl w-full max-w-3xl mb-3">
          <textarea
            className="w-full resize-none outline-0 p-3 bg-neutral-800 text-white"
            rows="2"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleEnter}
          />
          <div className="flex items-center justify-end">
            <button
              onClick={handleAsk}
              className="bg-white px-4 py-1 text-black rounded-full cursor-pointer hover:bg-gray-300"
            >
              Ask
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatApp;
