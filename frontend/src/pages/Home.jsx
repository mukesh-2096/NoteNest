import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getToken, fetchMe, getRecentNotes, getNotes } from "../utils/api";
import Sidebar from "../components/homeComponents/Sidebar";

export default function Home() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState(null);
  const [recentNotes, setRecentNotes] = useState([]);
  const [showAddNoteText, setShowAddNoteText] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) navigate('/login');
  }, [navigate]);

  useEffect(() => {
    let mounted = true;
    fetchMe().then((u) => {
      if (mounted && u?.name) setUserName(u.name);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    // Load recent notes from local storage and validate against server
    const loadRecentNotes = async () => {
      const recent = getRecentNotes();
      
      if (recent.length === 0) {
        setRecentNotes([]);
        return;
      }

      // Fetch all notes from server to validate
      const allNotes = await getNotes();
      const allNoteIds = new Set(allNotes.map(n => n._id));
      
      // Filter out deleted notes
      const validRecentNotes = recent.filter(note => allNoteIds.has(note._id));
      
      // Update localStorage with valid notes only
      if (validRecentNotes.length !== recent.length) {
        localStorage.setItem('nn_recent_notes', JSON.stringify(validRecentNotes));
      }
      
      setRecentNotes(validRecentNotes);
    };

    loadRecentNotes();
  }, []);

  // For welcome message, prefer first name if the user's full name is long
  const welcomeName = userName ? (userName.length > 12 ? userName.split(' ')[0] : userName) : null;

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
  };

  const handleOpenNote = (noteId) => {
    navigate(`/note/${noteId}`);
  };

  return (
    <div className="min-h-screen flex bg-[#0F172A] text-white relative overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
          linear-gradient(135deg, rgba(59,130,246,0.12), rgba(14,165,233,0.08))
        `,
        backgroundSize: "20px 20px, 100% 100%",
      }}
    >
      <Sidebar />

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Welcome */}
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-blue-400">{welcomeName || 'there'} 👋</span>
          </h1>
          <p className="text-slate-400 mb-8">
            Here’s what’s happening with your notes today.
          </p>

          {/* Recent Notes */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-white">Recent Notes</h2>
            
            {recentNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recentNotes.map((note) => (
                  <motion.div
                    key={note._id}
                    whileHover={{ y: -5 }}
                    className="bg-[#243244]/80 p-5 rounded-xl border border-white/10 shadow-lg hover:shadow-blue-500/10 transition cursor-pointer"
                    onClick={() => handleOpenNote(note._id)}
                  >
                    <h3 className="font-semibold text-white mb-2">{note.title || 'Untitled'}</h3>
                    <p className="text-slate-400 text-sm line-clamp-2">
                      {note.content || 'No content'}
                    </p>
                    <div className="flex justify-between items-center mt-3 text-xs text-slate-400">
                      <span>Edited {formatTimeAgo(note.updatedAt)}</span>
                      <button className="text-blue-400 hover:underline">Open</button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center justify-center py-16"
              >
                <img 
                  src="/no file.png" 
                  alt="No recent notes" 
                  className="w-48 h-48 mb-6 opacity-70"
                />
                <p className="text-slate-400 text-lg mb-2">No recent notes</p>
                <p className="text-slate-500 text-sm">Your recently opened notes will appear here</p>
              </motion.div>
            )}
          </div>
        </motion.div>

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
