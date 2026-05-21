import { useState, useRef, useCallback, KeyboardEvent } from "react";

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
  onStop?: () => void;
  isStreaming?: boolean;
}

function ChatInput({ onSend, disabled, onStop, isStreaming }: ChatInputProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    if (!input.trim() || disabled) return;
    onSend(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [input, disabled, onSend]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming) handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  return (
    <div className="chat-input-bar">
      <div className="chat-input-wrapper">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={
            isStreaming
              ? "AI 正在回复..."
              : "输入消息... (Enter 发送, Shift+Enter 换行)"
          }
          disabled={disabled}
          rows={1}
        />
        {isStreaming ? (
          <button className="chat-stop-btn" onClick={onStop} title="停止生成">
            &#x25A0;
          </button>
        ) : (
          <button
            className="chat-send-btn"
            onClick={handleSend}
            disabled={disabled || !input.trim()}
            title="发送"
          >
            &#8593;
          </button>
        )}
      </div>
    </div>
  );
}

export default ChatInput;
