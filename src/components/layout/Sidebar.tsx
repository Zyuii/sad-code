interface Session {
  id: string;
  title: string;
  updatedAt: number;
}

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  sessions: Session[];
  activeSessionId: string | null;
  onNewSession: () => void;
  onSelectSession: (id: string) => void;
}

function Sidebar({
  isOpen,
  onToggle,
  sessions,
  activeSessionId,
  onNewSession,
  onSelectSession,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${isOpen ? "" : "collapsed"}`}>
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <div className="sidebar-logo">S</div>
          <span>SAD Code</span>
        </div>
        <button className="sidebar-toggle" onClick={onToggle} title="Toggle sidebar">
          &#x2630;
        </button>
      </div>

      <div className="sidebar-sessions">
        {sessions.length === 0 ? (
          <div style={{ padding: "20px 12px", color: "var(--text-muted)", fontSize: "0.82rem", textAlign: "center" }}>
            暂无会话
          </div>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              className={`sidebar-session-item ${s.id === activeSessionId ? "active" : ""}`}
              onClick={() => onSelectSession(s.id)}
            >
              <span style={{ fontSize: "0.7rem" }}>&#x1F4AC;</span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {s.title}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-new-btn" onClick={onNewSession}>
          + 新建会话
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
