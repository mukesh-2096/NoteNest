import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/homeComponents/Sidebar";
import { getToken, getNotes, addRecentNote, deleteNote, togglePinNote } from "../utils/api";
import { motion } from "framer-motion";

export default function Notes() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("updated-desc");
  const [showAddNoteText, setShowAddNoteText] = useState(false);
  const [menuOpen, setMenuOpen] = useState(null); // Track which note menu is open

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }
    let mounted = true;
    (async () => {
      setLoading(true);
      const data = await getNotes();
      if (mounted) {
        setNotes(Array.isArray(data) ? data : []);
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const openNote = (id) => {
    const note = notes.find(n => n._id === id);
    if (note) {
      addRecentNote(note);
    }
    navigate(`/note/${id}`);
  };

  const handleDelete = async (e, noteId) => {
    e.stopPropagation(); // Prevent opening the note
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(noteId);
        setNotes(prevNotes => prevNotes.filter(n => n._id !== noteId));
        setMenuOpen(null);
      } catch (error) {
        console.error('Failed to delete note:', error);
        alert('Failed to delete note. Please try again.');
      }
    }
  };

  const handleTogglePin = async (e, noteId) => {
    e.stopPropagation(); // Prevent opening the note
    try {
      const updatedNote = await togglePinNote(noteId);
      setNotes(prevNotes => 
        prevNotes.map(n => n._id === noteId ? updatedNote : n)
      );
      setMenuOpen(null);
    } catch (error) {
      console.error('Failed to toggle pin:', error);
      alert('Failed to pin/unpin note. Please try again.');
    }
  };

  const toggleMenu = (e, noteId) => {
    e.stopPropagation(); // Prevent opening the note
    setMenuOpen(menuOpen === noteId ? null : noteId);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (menuOpen) setMenuOpen(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [menuOpen]);

  // relative timestamp: just now / X min ago / X h ago / else created date
  const whenText = (n) => {
    const now = Date.now();
    const upd = n?.updatedAt ? new Date(n.updatedAt).getTime() : now;
    const created = n?.createdAt ? new Date(n.createdAt).getTime() : upd;
    const diff = now - upd;
    const min = 60 * 1000;
    const hour = 60 * min;
    const day = 24 * hour;
    if (diff < min) return "just now";
    if (diff < hour) return `${Math.floor(diff / min)} min ago`;
    if (diff < day) return `${Math.floor(diff / hour)} h ago`;
    return new Date(created).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const sortedNotes = [...notes].sort((a, b) => {
    if (sort === 'updated-desc') return new Date(b.updatedAt) - new Date(a.updatedAt);
    if (sort === 'created-desc') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sort === 'created-asc') return new Date(a.createdAt) - new Date(b.createdAt);
    return 0;
  });

  const renderNoteCard = (n) => {
    const snippet = (n.content || '').replace(/<[^>]+>/g, '').slice(0, 200);
    return (
      <div
        key={n._id}
        className="relative text-left bg-[#243244]/80 p-5 rounded-xl border border-white/10 shadow-lg hover:shadow-blue-500/10 hover:translate-y-[-2px] transition cursor-pointer"
        onClick={() => openNote(n._id)}
      >
        {/* Pin indicator */}
        {n.pinned && (
          <div className="absolute top-3 left-3 text-yellow-400" title="Pinned">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>
            </svg>
          </div>
        )}

        {/* Three dots menu button */}
        <button
          onClick={(e) => toggleMenu(e, n._id)}
          className="absolute top-3 right-3 p-2 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Note options"
        >
          <svg className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="12" cy="19" r="2" />
          </svg>
        </button>

        {/* Dropdown Menu */}
        {menuOpen === n._id && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-12 right-3 bg-[#1E293B] border border-white/20 rounded-lg shadow-xl overflow-hidden z-10 min-w-[140px]"
          >
            <button
              onClick={(e) => handleTogglePin(e, n._id)}
              className="w-full px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z"/>
              </svg>
              {n.pinned ? 'Unpin' : 'Pin'}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(null);
                // Share functionality - placeholder for now
                alert('Share functionality coming soon!');
              }}
              className="w-full px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              Share
            </button>
            <button
              onClick={(e) => handleDelete(e, n._id)}
              className="w-full px-4 py-2.5 text-left text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
              Delete
            </button>
          </div>
        )}

        <h3 className="font-semibold text-white mb-2 truncate pr-8 pl-8" title={n.title}>
          {n.title || "Untitled"}
        </h3>
        <p className="text-slate-400 text-sm line-clamp-3">{snippet}</p>
        <div className="flex justify-between items-center mt-3 text-xs text-slate-400">
          <span>{whenText(n)}</span>
          <span className="opacity-60">&nbsp;</span>
        </div>
      </div>
    );
  };

  return (
    <div
      className="min-h-screen flex bg-[#0F172A] text-white relative overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
          linear-gradient(135deg, rgba(59,130,246,0.12), rgba(14,165,233,0.08))
        `,
        backgroundSize: "20px 20px, 100% 100%",
      }}
    >
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">My Notes</h1>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-[#1E293B]/80 border border-white/10 rounded-md px-3 py-2 text-sm text-slate-200"
            title="Sort notes"
          >
            <option value="updated-desc">Recently updated</option>
            <option value="created-desc">Newest created</option>
            <option value="created-asc">Oldest created</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-36 rounded-xl bg-white/5 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="text-slate-400">No notes yet. Create your first one.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedNotes.map(renderNoteCard)}
          </div>
        )}

        {/* Floating Add Note Button */}
        <div className="fixed bottom-8 right-8 flex items-center gap-3 group">
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: showAddNoteText ? 1 : 0, x: showAddNoteText ? 0 : 10 }}
            transition={{ duration: 0.2 }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg font-medium whitespace-nowrap pointer-events-none"
          >
            Add Note
          </motion.span>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onMouseEnter={() => setShowAddNoteText(true)}
            onMouseLeave={() => setShowAddNoteText(false)}
            onClick={() => navigate('/note/new')}
            className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300"
            aria-label="Add note"
          >
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </motion.button>
        </div>
      </main>
    </div>
  );
}
