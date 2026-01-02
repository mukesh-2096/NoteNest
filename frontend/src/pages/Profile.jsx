import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getToken, fetchMe, deleteAccount, clearToken, updateUser, clearRecentNotes } from "../utils/api";
import Sidebar from "../components/homeComponents/Sidebar";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState(1); // 1 or 2 for two-step confirmation

  useEffect(() => {
    const token = getToken();
    if (!token) navigate('/login');
  }, [navigate]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchMe().then((u) => {
      if (mounted) {
        setUser(u);
        setEditedName(u?.name || "");
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, []);

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel editing - reset to original name
      setEditedName(user?.name || "");
      setErrorMessage("");
    }
    setIsEditing(!isEditing);
  };

  const handleSaveName = async () => {
    if (!editedName.trim()) {
      setErrorMessage("Name cannot be empty");
      return;
    }

    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const updatedUser = await updateUser({ name: editedName.trim() });
      setUser(updatedUser);
      setIsEditing(false);
      setSuccessMessage("Name updated successfully!");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage(error?.message || "Failed to update name");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    setShowDeleteModal(true);
    setDeleteStep(1);
  };

  const handleConfirmDelete = async () => {
    if (deleteStep === 1) {
      // Move to step 2
      setDeleteStep(2);
    } else {
      // Final deletion
      try {
        await deleteAccount();
        clearToken();
        clearRecentNotes(); // Clear recent notes before redirecting
        navigate('/signup');
      } catch (e) {
        setErrorMessage(e?.message || 'Failed to delete account');
        setShowDeleteModal(false);
        setDeleteStep(1);
      }
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteStep(1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex bg-[#0F172A] text-white">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-slate-400">Loading...</div>
        </main>
      </div>
    );
  }

  const initials = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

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
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
          <p className="text-slate-400 mb-8">Manage your account information</p>

          {/* Success/Error Messages */}
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-600/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg mb-4"
            >
              {successMessage}
            </motion.div>
          )}
          
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-600/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mb-4"
            >
              {errorMessage}
            </motion.div>
          )}

          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-[#1E293B]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 mb-6"
          >
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                {initials}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white mb-1">{user?.name || 'User'}</h2>
                <p className="text-slate-400">{user?.email || 'No email'}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Full Name</label>
                {isEditing ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      className="flex-1 bg-[#0F172A]/50 border border-blue-500/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
                      placeholder="Enter your name"
                    />
                  </div>
                ) : (
                  <div className="bg-[#0F172A]/50 border border-white/10 rounded-lg px-4 py-3 text-white">
                    {user?.name || 'N/A'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Email Address</label>
                <div className="bg-[#0F172A]/50 border border-white/10 rounded-lg px-4 py-3 text-slate-400">
                  {user?.email || 'N/A'}
                  <span className="text-xs ml-2">(Cannot be changed)</span>
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Account Created</label>
                <div className="bg-[#0F172A]/50 border border-white/10 rounded-lg px-4 py-3 text-slate-400">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : 'N/A'}
                  <span className="text-xs ml-2">(Read only)</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSaveName}
                      disabled={saving}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      {saving ? (
                        <>
                          <i className="ri-loader-4-line animate-spin"></i>
                          Saving...
                        </>
                      ) : (
                        <>
                          <i className="ri-save-line"></i>
                          Save Changes
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleEditToggle}
                      disabled={saving}
                      className="px-6 py-3 bg-slate-600/20 hover:bg-slate-600/30 text-slate-300 rounded-lg font-medium transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleEditToggle}
                    className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2"
                  >
                    <i className="ri-edit-line"></i>
                    Edit Name
                  </button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Danger Zone */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-red-900/20 backdrop-blur-xl border border-red-500/30 rounded-2xl p-8"
          >
            <h3 className="text-xl font-semibold text-red-400 mb-2">Danger Zone</h3>
            <p className="text-slate-400 mb-4 text-sm">
              Once you delete your account, there is no going back. All your notes and data will be permanently deleted.
            </p>
            <button
              onClick={handleDeleteAccount}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-red-500/20"
            >
              Delete Account
            </button>
          </motion.div>
        </motion.div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#1E293B] border border-red-500/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
          >
            {deleteStep === 1 ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                    <i className="ri-alert-line text-2xl text-red-500"></i>
                  </div>
                  <h3 className="text-2xl font-bold text-red-400">Warning!</h3>
                </div>
                <p className="text-white text-lg mb-4">You are about to delete your account!</p>
                <div className="bg-red-900/20 border border-red-500/20 rounded-lg p-4 mb-6">
                  <p className="text-slate-300 text-sm mb-2">This will permanently remove:</p>
                  <ul className="text-slate-400 text-sm space-y-1 ml-4">
                    <li>• Your account</li>
                    <li>• All your notes</li>
                    <li>• All your data</li>
                  </ul>
                  <p className="text-red-400 text-sm mt-3 font-semibold">⚠️ This action CANNOT be undone!</p>
                </div>
                <p className="text-slate-300 mb-6">Are you sure you want to continue?</p>
                <div className="flex gap-3">
                  <button
                    onClick={handleCancelDelete}
                    className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
                  >
                    Continue
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center animate-pulse">
                    <i className="ri-error-warning-line text-2xl text-white"></i>
                  </div>
                  <h3 className="text-2xl font-bold text-red-500">Final Warning!</h3>
                </div>
                <p className="text-white text-lg mb-4">This is your last chance to cancel.</p>
                <div className="bg-red-600/20 border border-red-500/30 rounded-lg p-4 mb-6">
                  <p className="text-red-300 font-semibold mb-2">⚠️ FINAL CONFIRMATION</p>
                  <p className="text-slate-300 text-sm">
                    Once you click "Delete Forever", your account and all associated data will be permanently deleted. 
                    There is no way to recover your account or notes.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleCancelDelete}
                    className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200"
                  >
                    Keep My Account
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    className="flex-1 bg-red-700 hover:bg-red-800 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <i className="ri-delete-bin-line"></i>
                    Delete Forever
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
