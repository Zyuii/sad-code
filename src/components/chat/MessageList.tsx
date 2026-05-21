import type { Message } from "../../App";
import { renderMarkdown, escapeHtml } from "../../lib/markdown";

interface MessageListProps {
  messages: Message[];
}

function MessageList({ messages }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="empty-state">
        <div className="sidebar-logo" style={{ width: 48, height: 48, borderRadius: 12, fontSize: "1.3rem" }}>
          S
        </div>
        <h2>SAD Code</h2>
        <p>类 Claude Code 的多智能体编程助手</p>
      </div>
    );
  }

  return (
    <>
      {messages.map((msg) => (
        <div key={msg.id} className={`message ${msg.role}`}>
          <div className="message-avatar">
            {msg.role === "user" ? "U" : "AI"}
          </div>
          <div
            className="message-body"
            dangerouslySetInnerHTML={{
              __html: msg.role === "assistant" ? renderMarkdown(msg.content) : escapeHtml(msg.content),
            }}
          />
        </div>
      ))}
    </>
  );
}

export default MessageList;
