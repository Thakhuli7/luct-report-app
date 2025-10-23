import React from 'react';

const Sidebar = ({ currentView, setCurrentView, student, user, onLogout }) => {
  // Accept either `student` or `user` for compatibility
  const activeUser = user || student || {};

  // Role-based menu (student-focused by default)
  const getMenuItems = (role) => {
    const base = [
      { key: 'dashboard', label: 'Dashboard', icon: '📊' },
    ];

    if (role === 'student') {
      base.push(
        { key: 'monitor', label: 'Monitor', icon: '👁️' },
        { key: 'rate', label: 'Rate', icon: '⭐' },
      );
    }

    if (role === 'lecturer') {
      // Lecturer also needs quick access to monitoring tools
      base.push({ key: 'monitor', label: 'Monitor', icon: '👁️' });
    }

    base.push({ key: 'profile', label: 'Change Profile', icon: '👤' });
    return base;
  };

  const menuItems = getMenuItems(activeUser.role);

  const handleClick = (key) => {
    if (typeof setCurrentView === 'function') setCurrentView(key);
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h4>Student Portal</h4>
        <p>{activeUser?.name}</p>
        <small className="text-muted">{(activeUser?.role || 'student').replace('_', ' ')}</small>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map(item => (
          <li key={item.key}>
            <button
              type="button"
              className={currentView === item.key ? 'active' : ''}
              onClick={() => handleClick(item.key)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                width: '100%',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              {item.icon} {item.label}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => { if (typeof onLogout === 'function') onLogout(); }}
            style={{ color: '#e74c3c', background: 'none', border: 'none', padding: 0, width: '100%', textAlign: 'left', cursor: 'pointer' }}
          >
            🚪 Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;