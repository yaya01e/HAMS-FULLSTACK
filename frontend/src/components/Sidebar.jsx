export default function Sidebar({ items, active, onNav, logoLetter, logoStyle, bottomItems }) {
  return (
    <nav className="sidebar">
      <button className="logo-btn" style={logoStyle} onClick={() => onNav(items[0]?.id)}>
        {logoLetter}
      </button>
      <div className="nav-list">
        {items.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${active === item.id ? 'active' : ''}`}
            onClick={() => onNav(item.id)}
          >
            <div className="nav-icon">
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                dangerouslySetInnerHTML={{ __html: item.icon }} />
            </div>
            <span className="nav-lbl">{item.label}</span>
          </button>
        ))}
      </div>
      <div className="sidebar-bottom">
        {bottomItems && bottomItems.map(item => (
          <button key={item.id} className="nav-btn" onClick={item.onClick} style={item.style}>
            <div className="nav-icon">
              <svg fill="none" stroke={item.iconColor || 'currentColor'} strokeWidth="2" viewBox="0 0 24 24"
                dangerouslySetInnerHTML={{ __html: item.icon }} />
            </div>
            <span className="nav-lbl" style={{ color: item.iconColor }}>{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
