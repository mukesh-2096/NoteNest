import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function ErrorPage({ 
  title = "Oops! Something went wrong", 
  message = "We're having trouble connecting to our servers. Please check your internet connection and try again.",
  showHomeButton = true 
}) {
  const navigate = useNavigate();

  const handleRetry = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    navigate('/home');
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-[#0F172A] text-white relative overflow-hidden px-4"
      style={{
        backgroundImage: `
          radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
          linear-gradient(135deg, rgba(59,130,246,0.12), rgba(14,165,233,0.08))
        `,
        backgroundSize: "20px 20px, 100% 100%",
      }}
    >
      {/* Floating decorative blobs */}
      <motion.div
        className="absolute w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
        animate={{ x: [0, 100, -100, 0], y: [0, -100, 100, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        style={{ top: '10%', left: '10%' }}
      />
      <motion.div
        className="absolute w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10"
        animate={{ x: [0, -100, 100, 0], y: [0, 100, -100, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        style={{ bottom: '10%', right: '10%' }}
      />

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Error Image */}
          <motion.img
            src="/hand-drawn-404-error.png"
            alt="Error"
            className="w-64 h-64 md:w-80 md:h-80 mx-auto mb-8 opacity-90"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.9 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          />

          {/* Error Title */}
          <motion.h1
            className="text-3xl md:text-4xl font-bold mb-4 text-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {title}
          </motion.h1>

          {/* Error Message */}
          <motion.p
            className="text-slate-400 text-lg mb-8 px-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            {message}
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <button
              onClick={handleRetry}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-blue-500/20 flex items-center gap-2 min-w-[200px] justify-center"
            >
              <i className="ri-refresh-line text-xl"></i>
              Try Again
            </button>
            
            {showHomeButton && (
              <button
                onClick={handleGoHome}
                className="bg-slate-600/20 hover:bg-slate-600/30 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 border border-white/10 flex items-center gap-2 min-w-[200px] justify-center"
              >
                <i className="ri-home-line text-xl"></i>
                Go Home
              </button>
            )}
          </motion.div>

          {/* Additional Help Text */}
          <motion.div
            className="mt-8 text-sm text-slate-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <p>If the problem persists, please contact support.</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
