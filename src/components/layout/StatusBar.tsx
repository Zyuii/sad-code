interface ServerStatus {
  connected: boolean;
  provider: string;
  model: string;
}

interface StatusBarProps {
  status: ServerStatus;
  isStreaming: boolean;
}

function StatusBar({ status, isStreaming }: StatusBarProps) {
  return (
    <div className="status-bar">
      <div className="status-left">
        <div className="status-badge">
          <span className={`status-dot ${status.connected ? "" : "offline"}`} />
          <span>{status.connected ? status.provider : "offline"}</span>
        </div>
        {status.connected && (
          <span className="status-badge">{status.model}</span>
        )}
      </div>
      <div className="status-right">
        {isStreaming && <span className="status-badge">Streaming...</span>}
        <span>SAD Code v0.1.0</span>
      </div>
    </div>
  );
}

export default StatusBar;
