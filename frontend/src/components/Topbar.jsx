export default function Topbar({ title, subtitle, role, userName, avatarLetter, avatarStyle, badgeStyle, unreadCount, onNotifClick }) {
  return (
    <div className="topbar">
      <div>
        <span className="topbar-title">{title}</span>
        {subtitle && <div className="topbar-subtitle">{subtitle}</div>}
      </div>
      <span className="badge badge-online">● ONLINE</span>
      <span className="badge" style={badgeStyle}>{role}</span>
      <div className="topbar-right">
        {onNotifClick && (
          <button className="notif-btn" onClick={onNotifClick}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && <div className="notif-dot" />}
          </button>
        )}
        <div className="avatar" style={avatarStyle}>{avatarLetter}</div>
        <span className="topbar-name">{userName}</span>
      </div>
    </div>
  );
}
