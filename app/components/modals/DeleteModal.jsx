// components/modals/DeleteModal.jsx
"use client";

import { Loader2, Trash2, AlertTriangle, X } from "lucide-react";
import { Inter } from "next/font/google";

// Premium Inter Font
const inter = Inter({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

/**
 * Compact Premium Delete Modal
 * Apple-inspired design with smooth animations
 */

export default function DeleteModal({
  isOpen = false,
  onClose,
  onConfirm,
  loading = false,
  title = "Delete Item",
  message = "Are you sure you want to delete this item?",
  itemName = null,
  warningText = "This action cannot be undone.",
  confirmButtonText = "Delete",
  cancelButtonText = "Cancel",
}) {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
  };

  const handleClose = () => {
    if (!loading && onClose) onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !loading) {
      handleClose();
    }
  };

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap');
        
        @keyframes modal-slide {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(-10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        .modal-animate {
          animation: modal-slide 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>

      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md ${inter.className}`}
        onClick={handleBackdropClick}
      >
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm modal-animate border border-gray-200">
          
          {/* Close Button */}
          <button
            onClick={handleClose}
            disabled={loading}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-1.5 rounded-lg transition-all disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="flex flex-col items-center pt-6 pb-4 px-6">
            {/* Icon */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center mb-3 border-2 border-red-100">
              <AlertTriangle className="w-7 h-7 text-red-600" strokeWidth={2.5} />
            </div>

            {/* Title */}
            <h3 className="text-lg font-bold text-gray-900 tracking-tight">
              {title}
            </h3>
          </div>

          {/* Content */}
          <div className="px-6 pb-5 text-center space-y-3">
            {/* Message */}
            <p className="text-sm text-gray-600 font-medium">
              {message}
            </p>
            
            {/* Item Name (if provided) */}
            {itemName && (
              <div className="bg-red-50 rounded-xl px-4 py-2.5 border border-red-200">
                <p className="text-sm font-bold text-red-700 truncate">
                  "{itemName}"
                </p>
              </div>
            )}

            {/* Warning */}
            <div className="flex items-center justify-center gap-2 text-xs text-red-600 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{warningText}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-4 border-t border-gray-200 flex gap-2 bg-gray-50 rounded-b-2xl">
            <button
              onClick={handleClose}
              disabled={loading}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50"
            >
              {cancelButtonText}
            </button>
            
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-red-500/30"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
              ) : (
                <>
                  <Trash2 className="w-4 h-4" strokeWidth={2.5} />
                  <span>{confirmButtonText}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}