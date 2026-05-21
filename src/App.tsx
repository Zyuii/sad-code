import { useState, useRef, useEffect, useCallback } from "react";
import Sidebar from "./components/layout/Sidebar";
import ChatInput from "./components/chat/ChatInput";
import MessageList from "./components/chat/MessageList";
import StatusBar from "./components/layout/StatusBar";
import { renderMarkdown } from "./lib/markdown";
import { streamChat, checkHealth, type ChatMessage } from "./api/chat";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface ServerStatus {
  connected: boolean;
  provider: string;
  model: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [serverStatus, setServerStatus] = useState<ServerStatus>({
    connected: false,
    provider: "deepseek",
    model: "deepseek-chat",
  });
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Health check on startup
  useEffect(() => {
    let cancelled = false;
    async function ping() {
      try {
        const health = await checkHealth();
        if (!cancelled) {
          setServerStatus({
            connected: true,
            provider: health.provider,
            model: health.model,
          });
        }
      } catch {
        if (!cancelled) {
          setServerStatus((s) => ({ ...s, connected: false }));
        }
      }
    }
    ping();
    const interval = setInterval(ping, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const handleSend = useCallback(
    async (input: string) => {
      if (!input.trim() || isStreaming) return;

      const userMsg: Message = {
        id: Date.now().toString(),
        role: "user",
        content: input,
        timestamp: Date.now(),
      };

      const assistantId = (Date.now() + 1).toString();
      const assistantMsg: Message = {
        id: assistantId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setIsStreaming(true);

      const history: ChatMessage[] = [
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
        { role: "user" as const, content: input },
      ];

      const controller = new AbortController();
      abortRef.current = controller;

      let fullContent = "";

      await streamChat(
        history,
        (chunk) => {
          fullContent += chunk;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: fullContent } : m
            )
          );
        },
        () => {
          setIsStreaming(false);
          abortRef.current = null;
        },
        (error) => {
          const errorHtml = renderMarkdown(
            `**Error:** ${error}\n\n> 请确认：\n> 1. 服务器已启动 (\\\`cd server && npm start\\\`)\n> 2. \\\`DEEPSEEK_API_KEY\\\` 已在 \\\`.env\\\` 中正确配置`
          );
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: errorHtml } : m
            )
          );
          setIsStreaming(false);
          abortRef.current = null;
          setServerStatus((s) => ({ ...s, connected: false }));
        },
        controller.signal
      );
    },
    [messages, isStreaming]
  );

  const handleStopStreaming = () => {
    abortRef.current?.abort();
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        sessions={[]}
        activeSessionId={null}
        onNewSession={() => {
          setMessages([]);
          // Clear server session
          fetch("http://localhost:3100/api/v1/session/default", {
            method: "DELETE",
          }).catch(() => {});
        }}
        onSelectSession={() => {}}
      />
      <div className="main-area">
        <main className="main-content">
          <div className="chat-container">
            <MessageList messages={messages} />
            <div ref={messagesEndRef} />
          </div>
          <ChatInput
            onSend={handleSend}
            disabled={isStreaming}
            onStop={handleStopStreaming}
            isStreaming={isStreaming}
          />
        </main>
        <StatusBar status={serverStatus} isStreaming={isStreaming} />
      </div>
    </div>
  );
}

export default App;
