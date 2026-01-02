import React, { useState, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { BACKEND, authHeaders, getNote, addRecentNote } from "../utils/api";
import Sidebar from "../components/homeComponents/Sidebar";

// Notion-style Add Note page: seamless writing surface, no separate editor box.
export default function AddNote() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const titleRef = useRef(null);
  const contentRef = useRef(null);
  const isNew = !id;

  // Autofocus: put cursor in title first; if title exists, focus content at end
  useEffect(() => {
    const t = titleRef.current;
    const c = contentRef.current;
    if (t) {
      t.focus();
    } else if (c) {
      c.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(c);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (err) {
        // ignore focus errors in older browsers
        console.debug('focus-caret init error', err);
      }
    }
  }, []);

  // If editing an existing note, fetch and populate once refs are ready
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      try {
        const note = await getNote(id);
        if (!mounted || !note) return;
        setTitle(note.title || "");
        setContent(note.content || "");
        
        // Add to recent notes when opening for editing
        addRecentNote(note);
        
        // put HTML into the editable surface without causing re-renders
        if (contentRef.current) {
          const c = contentRef.current;
          c.innerHTML = note.content || "";
          // focus at end for editing
          c.focus();
          try {
            const range = document.createRange();
            range.selectNodeContents(c);
            range.collapse(false);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
          } catch (err) {
            console.debug('caret set error', err);
          }
        }
      } catch (e) {
        console.error("fetch note error:", e);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!title.trim() && !content.trim()) {
      // Nothing to save
      navigate("/notes");
      return;
    }
    setSaving(true);
    try {
      const html = contentRef.current?.innerHTML ?? content;
      const method = isNew ? "POST" : "PUT";
      const url = isNew ? `${BACKEND}/api/notes` : `${BACKEND}/api/notes/${id}`;
      await fetch(url, {
        method,
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() || "Untitled", content: html }),
      });
      navigate("/notes");
    } catch (e) {
      console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  }, [title, content, navigate, isNew, id]);

  // Allow Ctrl+S / Cmd+S to save quickly
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      handleSave();
    }
  };

  return (
    <div
      className="h-screen flex bg-[#0F172A] text-white overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
          linear-gradient(135deg, rgba(59,130,246,0.12), rgba(14,165,233,0.08))
        `,
        backgroundSize: "20px 20px, 100% 100%",
      }}
      onKeyDown={handleKeyDown}
    >
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Local style for contenteditable placeholder */}
        <style>{`
          [contenteditable][data-placeholder]:empty:before { content: attr(data-placeholder); color: #64748b; }
        `}</style>
        {/* Top bar */}
        <div className="flex justify-between items-center px-14 pt-10 pb-5 border-b border-white/5 backdrop-blur-xl sticky top-0 bg-[#0F172A]/70 z-10">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled Note..."
            ref={titleRef}
            className="flex-1 bg-transparent text-4xl font-semibold tracking-tight text-white placeholder-slate-500 focus:outline-none caret-blue-400"
          />
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/notes")}
              className="px-4 py-2 rounded-md bg-white/10 hover:bg-white/20 text-slate-300 text-sm transition"
            >
              Back
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className={`px-5 py-2 rounded-md text-sm font-medium transition ${
                saving
                  ? "bg-blue-500/40 text-slate-300 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-900/30"
              }`}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        {/* Seamless Notion-like writing surface */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex-1 overflow-y-auto px-14 pb-24"
          // ensure container is focusable to capture key events if needed
          tabIndex={-1}
        >
          <div className="max-w-4xl mx-auto">
            <div
              ref={contentRef}
              contentEditable
              suppressContentEditableWarning
              onInput={(e) => setContent(e.currentTarget.innerHTML)}
              className="pt-10 text-slate-200 text-lg leading-relaxed focus:outline-none max-w-none whitespace-pre-wrap caret-blue-400"
              style={{ minHeight: "100%" }}
              data-placeholder="Start writing your thoughts..."
            ></div>
          </div>
        </motion.div>

      </main>
    </div>
  );
}
