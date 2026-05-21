import { useState, useRef, useEffect } from "react";
import Sidebar from "./components/layout/Sidebar";
import ChatInput from "./components/chat/ChatInput";
import MessageList from "./components/chat/MessageList";
import { renderMarkdown } from "./lib/markdown";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (input: string) => {
    if (!input.trim() || isStreaming) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);

    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, assistantMsg]);

    setIsStreaming(true);

    try {
      const response = await fetch("http://localhost:3100/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      if (!response.ok || !response.body) {
        throw new Error("API request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((line) => line.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              fullContent += parsed.content;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: fullContent } : m
                )
              );
            }
          } catch {
            // partial chunk, ignore
          }
        }
      }
    } catch {
      const errorHtml = renderMarkdown(
        "*SAD Code 后端服务未启动。请确保 sad-code-server 正在运行。*"
      );
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId ? { ...m, content: errorHtml } : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        sessions={[]}
        activeSessionId={null}
        onNewSession={() => {}}
        onSelectSession={() => {}}
      />
      <main className="main-content">
        <div className="chat-container">
          <MessageList messages={messages} />
          <div ref={messagesEndRef} />
        </div>
        <ChatInput onSend={handleSend} disabled={isStreaming} />
      </main>
    </div>
  );
}

export default App;
