import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { logout, fetchMe, clearToken } from "../../utils/api";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    // Read from localStorage on initial load
    const saved = localStorage.getItem('sidebar_collapsed');
    return saved === 'true';
  });

  const handleLogout = () => {
    try {
      logout();
    } finally {
      navigate('/login');
    }
  };

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    // Save to localStorage
    localStorage.setItem('sidebar_collapsed', newState.toString());
  };

  return (
    <aside className={`${isCollapsed ? 'w-20' : 'w-72'} bg-[#1E293B]/80 backdrop-blur-xl border-r border-white/10 flex flex-col justify-between p-6 transition-all duration-300 ease-in-out relative`}>
      {/* Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-4 top-12 w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 z-10 border-2 border-white/20"
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
            <path d="M15 12H3" strokeWidth="2" />
          </svg>
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
            <path d="M9 12h12" strokeWidth="2" />
          </svg>
        )}
      </button>

      <div>
        {/* Logo */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} mb-10`}>
          <div className="w-10 h-10 bg-white text-[#0C1892] rounded-md flex items-center justify-center font-bold">NN</div>
          {!isCollapsed && <h1 className="text-xl font-semibold text-white">NoteNest</h1>}
        </div>

        {/* Nav Links */}
        <nav className="space-y-4">
          <Link 
            to="/home" 
            className={`flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'} rounded-lg transition-all duration-200 ${location.pathname === '/home' ? 'bg-blue-600/20 text-blue-400 font-medium shadow-lg shadow-blue-500/20' : 'hover:bg-white/10 text-white hover:scale-105'}`}
            title={isCollapsed ? "Dashboard" : ""}
          >
            {isCollapsed ? (
              <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="14" y="14" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
              </svg>
            ) : (
              <>
                <i className="ri-dashboard-line text-lg"></i> Dashboard
              </>
            )}
          </Link>
          <Link 
            to="/notes" 
            className={`flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'} rounded-lg transition-all duration-200 ${location.pathname === '/notes' ? 'bg-blue-600/20 text-blue-400 font-medium shadow-lg shadow-blue-500/20' : 'hover:bg-white/10 text-white hover:scale-105'}`}
            title={isCollapsed ? "My Notes" : ""}
          >
            {isCollapsed ? (
              <svg className="w-9 h-9" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" fillOpacity="0.9"/>
                <path d="M14 2v6h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="9" y1="13" x2="15" y2="13" stroke="#1E293B" strokeWidth="2" strokeLinecap="round"/>
                <line x1="9" y1="17" x2="15" y2="17" stroke="#1E293B" strokeWidth="2" strokeLinecap="round"/>
                <line x1="9" y1="9" x2="11" y2="9" stroke="#1E293B" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              <>
                <i className="ri-sticky-note-line text-lg"></i> My Notes
              </>
            )}
          </Link>
          <Link 
            to="/pinned" 
            className={`flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'} rounded-lg transition-all duration-200 ${location.pathname === '/pinned' ? 'bg-blue-600/20 text-blue-400 font-medium shadow-lg shadow-blue-500/20' : 'hover:bg-white/10 text-white hover:scale-105'}`}
            title={isCollapsed ? "Pinned Notes" : ""}
          >
            {isCollapsed ? (
              <svg className="w-9 h-9" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>
              </svg>
            ) : (
              <>
                <i className="ri-pushpin-line text-lg"></i> Pinned Notes
              </>
            )}
          </Link>
          <Link 
            to="/shared" 
            className={`flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2'} rounded-lg transition-all duration-200 ${location.pathname === '/shared' ? 'bg-blue-600/20 text-blue-400 font-medium shadow-lg shadow-blue-500/20' : 'hover:bg-white/10 text-white hover:scale-105'}`}
            title={isCollapsed ? "Collabed Notes" : ""}
          >
            {isCollapsed ? (
              <svg className="w-9 h-9" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
              </svg>
            ) : (
              <>
                <i className="ri-share-line text-lg"></i> Collabed Notes
              </>
            )}
          </Link>
        </nav>
      </div>

      {/* Profile */}
      <div className="border-t border-white/10 pt-4">
        <Profile isCollapsed={isCollapsed} />
        {!isCollapsed && (
          <div className="mt-4 space-y-2">
            <button 
              onClick={() => navigate('/profile')}
              className="w-full bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2"
            >
              <i className="ri-user-settings-line"></i>
              Profile
            </button>
            <button onClick={handleLogout} className="w-full bg-red-600/20 text-red-400 hover:bg-red-600/30 py-2 rounded-lg text-sm transition flex items-center justify-center gap-2">
              <i className="ri-logout-box-line"></i>
              Logout
            </button>
          </div>
        )}
        {isCollapsed && (
          <div className="mt-4 space-y-3 flex flex-col items-center">
            <button 
              onClick={() => navigate('/profile')}
              className="w-full flex justify-center p-2.5 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 rounded-lg transition-all duration-200 hover:scale-105"
              title="Profile"
            >
              <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
            <button 
              onClick={handleLogout} 
              className="w-full flex justify-center p-2.5 bg-red-600/20 text-red-400 hover:bg-red-600/30 rounded-lg transition-all duration-200 hover:scale-105"
              title="Logout"
            >
              <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

function Profile({ isCollapsed }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetchMe().then((u) => {
      if (mounted) setUser(u);
    });
    return () => { mounted = false; };
  }, []);

  const name = user?.name || 'User';
  const initials = name.charAt(0).toUpperCase();

  if (isCollapsed) {
    return (
      <div className="flex justify-center">
        <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center font-bold text-white" title={name}>
          {initials}
        </div>
      </div>
    );
  }

  // Determine sizing based on name length
  const nameLen = name.length;
  // short: <=12, medium: 13-24, long: >24
  const avatarSizeClass = nameLen <= 12 ? 'w-10 h-10 text-base' : nameLen <= 24 ? 'w-9 h-10 text-sm' : 'w-8 h-9 text-xs';
  const nameClass = nameLen <= 12 ? 'text-base font-semibold' : nameLen <= 24 ? 'text-sm font-semibold truncate' : 'text-xs font-semibold truncate';
  const emailClass = nameLen > 24 ? 'text-xs text-slate-400 truncate' : 'text-xs text-slate-400 truncate';

  return (
    <div className="flex items-center gap-3">
      {/* Vertical pill avatar to match design; size adjusts for name length */}
      <div className={`${avatarSizeClass} bg-blue-500 rounded-2xl flex items-center justify-center font-bold text-white`}> 
        {initials}
      </div>
      <div className="min-w-0">
        <p className={`${nameClass}`} title={name}>{name}</p>
        <p className={`${emailClass}`} title={user?.email || ''}>{user?.email || '—'}</p>
      </div>
    </div>
  );
}
